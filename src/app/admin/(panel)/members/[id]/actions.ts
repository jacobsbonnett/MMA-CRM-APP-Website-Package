"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin/auth";
import { adminSandboxMode, mutateSandbox, sandboxId, sandboxNow } from "@/lib/admin/sandbox";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { saveProfileImage } from "@/lib/admin/profile-images";
import type { AdminActionState } from "@/app/admin/actions";

const field = (form:FormData,key:string,max=5000) => String(form.get(key)||"").trim().slice(0,max);
const profilePath = (memberId:string) => `/admin/members/${encodeURIComponent(memberId)}`;

function finish(memberId:string, result:string) {
  revalidatePath(profilePath(memberId));
  revalidatePath("/admin/members");
  redirect(`${profilePath(memberId)}?${result}=1`);
}

export async function updateMemberPhoto(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const session = await requireStaff();
    const memberId = field(form, "member_id", 100);
    const photo = form.get("photo");
    if (!memberId) return { error: "Member profile is required." };
    if (!(photo instanceof File) || photo.size === 0)
      return { error: "Choose a photo to upload." };

    if (adminSandboxMode()) {
      const exists = await mutateSandbox((data) => data.gym_members.some((member) => member.id === memberId));
      if (!exists) return { error: "Member profile was not found." };
    } else {
      const db = createSupabaseAdmin();
      if (!db) return { error: "Database unavailable." };
      const { data: member } = await db.from("gym_members").select("id").eq("id", memberId).maybeSingle();
      if (!member) return { error: "Member profile was not found." };
    }

    const photoUrl = await saveProfileImage(photo, `member-${memberId}`);
    if (adminSandboxMode()) {
      await mutateSandbox((data) => {
        const member = data.gym_members.find((row) => row.id === memberId);
        if (!member) throw new Error("Member profile was not found.");
        member.photo_url = photoUrl;
        member.updated_at = sandboxNow();
      });
    } else {
      const db = createSupabaseAdmin();
      if (!db) return { error: "Database unavailable." };
      const { error } = await db.from("gym_members").update({ photo_url: photoUrl }).eq("id", memberId);
      if (error) throw error;
      await db.from("audit_log").insert({actor_id:session.userId,action:"member.photo_updated",entity_type:"gym_member",entity_id:memberId,after_data:{photo_url:photoUrl}});
    }
    revalidatePath(profilePath(memberId));
    revalidatePath("/admin/members");
    return { error: "", success: "Profile photo updated." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Profile photo could not be updated." };
  }
}

export async function addMemberNote(form:FormData) {
  const session=await requireStaff();
  const memberId=field(form,"member_id",100),body=field(form,"body",5000);let failed=false;
  try {
    if(!memberId || !body)throw new Error("Member and note are required");
    if(adminSandboxMode())await mutateSandbox(data=>{
      if(!data.gym_members.some(member=>member.id===memberId))throw new Error("Member not found");
      data.member_notes.push({id:sandboxId(),member_id:memberId,author_id:"sandbox-owner",body,created_at:sandboxNow()});
    });
    else {
      const db=createSupabaseAdmin();if(!db)throw new Error("Database unavailable");
      const {error}=await db.from("member_notes").insert({member_id:memberId,author_id:session.userId,body});if(error)throw error;
      await db.from("audit_log").insert({actor_id:session.userId,action:"member.note_added",entity_type:"gym_member",entity_id:memberId,after_data:{body}});
    }
  } catch {failed=true;}
  finish(memberId,failed?"error":"note_saved");
}

export async function scheduleMemberTrial(form:FormData) {
  const session=await requireStaff();
  const memberId=field(form,"member_id",100),occurrenceId=field(form,"occurrence_id",100);let failed=false;
  try {
    if(!memberId || !occurrenceId)throw new Error("Choose a class");
    if(adminSandboxMode())await mutateSandbox(data=>{
      if(!data.gym_members.some(member=>member.id===memberId))throw new Error("Member not found");
      if(data.trial_bookings.some(booking=>booking.member_id===memberId && booking.status==="attended"))throw new Error("Free trial already used");
      if(data.trial_bookings.some(booking=>booking.member_id===memberId && booking.status==="scheduled"))throw new Error("Free trial already scheduled");
      const occurrence=data.class_occurrences.find(row=>row.id===occurrenceId),series=occurrence&&data.class_series.find(row=>row.id===occurrence.series_id);
      if(!occurrence || occurrence.is_cancelled || new Date(String(occurrence.starts_at))<=new Date() || !series?.is_trial_eligible || !series.is_active)throw new Error("Class is not trial eligible");
      data.trial_bookings.push({id:sandboxId(),lead_id:null,member_id:memberId,occurrence_id:occurrenceId,status:"scheduled",created_by:"sandbox-owner",created_at:sandboxNow()});
    });
    else {
      const db=createSupabaseAdmin();if(!db)throw new Error("Database unavailable");
      const [{data:member},{data:occurrence},{data:prior}] = await Promise.all([
        db.from("gym_members").select("id").eq("id",memberId).maybeSingle(),
        db.from("class_occurrences").select("id,starts_at,class_series!inner(is_trial_eligible,is_active)").eq("id",occurrenceId).eq("is_cancelled",false).maybeSingle(),
        db.from("trial_bookings").select("id,status").eq("member_id",memberId).in("status",["scheduled","attended"]),
      ]);
      const series=Array.isArray(occurrence?.class_series)?occurrence.class_series[0]:occurrence?.class_series;
      if(!member || !occurrence || new Date(occurrence.starts_at)<=new Date() || !series?.is_trial_eligible || !series.is_active || prior?.length)throw new Error("Member is not eligible for this free trial");
      const {error}=await db.from("trial_bookings").insert({lead_id:null,member_id:memberId,occurrence_id:occurrenceId,status:"scheduled",created_by:session.userId});if(error)throw error;
      await db.from("audit_log").insert({actor_id:session.userId,action:"member.free_trial_scheduled",entity_type:"gym_member",entity_id:memberId,after_data:{occurrence_id:occurrenceId}});
    }
  } catch {failed=true;}
  finish(memberId,failed?"error":"trial_saved");
}

export async function updateMemberTrialStatus(form:FormData) {
  const session=await requireStaff();
  const memberId=field(form,"member_id",100),bookingId=field(form,"booking_id",100),status=field(form,"status",20);let failed=false;
  try {
    if(!memberId || !bookingId || !["attended","missed","cancelled"].includes(status))throw new Error("Invalid trial update");
    if(adminSandboxMode())await mutateSandbox(data=>{
      const booking=data.trial_bookings.find(row=>row.id===bookingId && row.member_id===memberId);if(!booking || booking.status!=="scheduled")throw new Error("Booking cannot be updated");booking.status=status;booking.updated_at=sandboxNow();
    });
    else {
      const db=createSupabaseAdmin();if(!db)throw new Error("Database unavailable");
      const {data,error}=await db.from("trial_bookings").update({status}).eq("id",bookingId).eq("member_id",memberId).eq("status","scheduled").select("id");if(error || !data?.length)throw new Error("Booking cannot be updated");
      await db.from("audit_log").insert({actor_id:session.userId,action:`member.free_trial_${status}`,entity_type:"gym_member",entity_id:memberId,after_data:{booking_id:bookingId,status}});
    }
  } catch {failed=true;}
  finish(memberId,failed?"error":"trial_saved");
}
