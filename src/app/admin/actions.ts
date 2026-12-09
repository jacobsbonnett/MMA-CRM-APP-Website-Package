"use server";
import {academyTimestamp} from "@/lib/academy-calendar";
import {publication} from "@/lib/app-access";


import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  createSupabaseAdmin,
  createSupabaseServer,
} from "@/lib/supabase/server";
import {
  requireStaff,
  requireStaffWithoutMfa,
  type AdminRole,
} from "@/lib/admin/auth";
import {
  adminSandboxMode,
  mutateSandbox,
  sandboxId,
  sandboxNow,
  type SandboxData,
} from "@/lib/admin/sandbox";
import { saveProfileImage } from "@/lib/admin/profile-images";

export type AdminActionState = {
  error: string;
  success?: string;
  qrCode?: string;
  factorId?: string;
};
const clean = (form: FormData, key: string, max = 5000) =>
  String(form.get(key) || "")
    .trim()
    .slice(0, max);
const nullable = (value: string) => value || null;

function sandboxTable(data: SandboxData, table: string) {
  return data[table as keyof SandboxData] as Array<
    Record<string, unknown> & { id: string }
  >;
}

function sandboxOccurrences(row: Record<string, unknown> & { id: string }) {
  const start = String(row.starts_on),
    end = String(row.recurrence_until || start),
    recurrence = String(row.recurrence || "none"),
    weekdays = Array.isArray(row.weekdays) ? row.weekdays.map(Number) : [];
  const dates: string[] = [];
  const current = new Date(`${start}T12:00:00`);
  const final = new Date(`${end}T12:00:00`);
  const startDay = current.getDay();
  while (current <= final && dates.length < 366) {
    const iso = current.toISOString().slice(0, 10),
      day = (current.getDay() + 6) % 7;
    const include =
      recurrence === "none"
        ? iso === start
        : recurrence === "daily" ||
          (recurrence === "weekly" && current.getDay() === startDay) ||
          (recurrence === "selected_weekdays" && weekdays.includes(day)) ||
          (recurrence === "monthly" &&
            current.getDate() === new Date(`${start}T12:00:00`).getDate());
    if (include) dates.push(iso);
    current.setDate(current.getDate() + 1);
  }
  return dates.map((date) => ({
    id: sandboxId(),
    series_id: row.id,
    starts_at: academyTimestamp(date,String(row.start_time)),
    ends_at: academyTimestamp(date,String(row.end_time)),
    coach_id: row.coach_id || null,
    title_override: null,
    location_override: null,
    is_cancelled: false,
    created_at: sandboxNow(),
  }));
}

async function writer(roles?: AdminRole[]) {
  const session = await requireStaff(roles);
  const db = createSupabaseAdmin();
  if (!db) throw new Error("Admin database access is not configured.");
  return { db, session };
}

async function audit(
  db: NonNullable<ReturnType<typeof createSupabaseAdmin>>,
  actorId: string,
  action: string,
  entityType: string,
  entityId?: string,
  after?: unknown,
) {
  await db
    .from("audit_log")
    .insert({
      actor_id: actorId,
      action,
      entity_type: entityType,
      entity_id: entityId || null,
      after_data: after || null,
    });
}

export async function adminLogin(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  const email = clean(form, "email", 254).toLowerCase();
  const password = clean(form, "password", 512);
  if (!email || !password) return { error: "Enter your email and password." };
  const db = await createSupabaseServer();
  if (!db)
    return { error: "Admin sign-in needs the Supabase environment settings." };
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error || !data.user)
    return { error: "Unable to sign in. Check your details and try again." };
  const { data: profile } = await db
    .from("admin_profiles")
    .select("is_active,mfa_required")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!profile?.is_active) {
    await db.auth.signOut();
    return {
      error: "This account does not have active Campo MMA staff access.",
    };
  }
  const { data: assurance } =
    await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (profile.mfa_required && assurance?.currentLevel !== "aal2")
    redirect("/admin/mfa");
  redirect("/admin");
}

export async function adminLogout() {
  const db = await createSupabaseServer();
  if (db) await db.auth.signOut();
  redirect("/admin/login");
}

export async function beginMfaEnrollment(
  _state: AdminActionState,
): Promise<AdminActionState> {
  void _state;
  await requireStaffWithoutMfa();
  const db = await createSupabaseServer();
  if (!db) return { error: "Authentication is not configured." };
  const { data: factors } = await db.auth.mfa.listFactors();
  const existing = factors?.totp?.find(
    (factor) => factor.status === "verified",
  );
  if (existing)
    return {
      error: "",
      success: "Authenticator is enrolled. Enter a current code below.",
      factorId: existing.id,
    };
  const { data, error } = await db.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "Campo MMA Admin",
  });
  if (error || !data)
    return { error: "Could not start MFA enrollment. Try again." };
  return {
    error: "",
    success:
      "Scan this code with your authenticator app, then enter the six-digit code.",
    qrCode: data.totp.qr_code,
    factorId: data.id,
  };
}

export async function verifyMfa(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  await requireStaffWithoutMfa();
  const code = clean(form, "code", 8).replace(/\s/g, "");
  let factorId = clean(form, "factorId", 100);
  const db = await createSupabaseServer();
  if (!db) return { error: "Authentication is not configured." };
  if (!factorId) {
    const { data } = await db.auth.mfa.listFactors();
    factorId = data?.totp?.[0]?.id || "";
  }
  if (!factorId || !/^\d{6}$/.test(code))
    return { error: "Enter the six-digit code from your authenticator app." };
  const { error } = await db.auth.mfa.challengeAndVerify({ factorId, code });
  if (error)
    return {
      error: "That code was not accepted. Wait for a new code and try again.",
      factorId,
    };
  redirect("/admin");
}

export async function createLead(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    if (adminSandboxMode()) {
      const firstName = clean(form, "firstName", 80),
        email = clean(form, "email", 254).toLowerCase();
      if (!firstName || !email)
        return { error: "First name and email are required." };
      const id = await mutateSandbox((data) => {
        if (data.crm_leads.some((v) => String(v.email).toLowerCase() === email))
          throw new Error("A lead with this email already exists.");
        const leadId = sandboxId(),
          created = sandboxNow();
        data.crm_leads.push({
          id: leadId,
          first_name: firstName,
          last_name: nullable(clean(form, "lastName", 80)),
          email,
          phone: nullable(clean(form, "phone", 30)),
          program_interest: clean(form, "programInterest", 120) || "Not Sure",
          experience_level: nullable(clean(form, "experienceLevel", 120)),
          preferred_contact_method:
            clean(form, "preferredContactMethod", 20) || "Email",
          source: clean(form, "source", 120) || "Staff entry",
          stage: "new_lead",
          contact_consent: form.get("contactConsent") === "on",
          marketing_consent: false,
          assigned_coach_id: nullable(clean(form, "assignedCoachId", 100)),
          next_follow_up_at: nullable(clean(form, "nextFollowUp", 40)),
          last_contact_at: null,
          message: null,
          created_at: created,
          updated_at: created,
        });
        data.crm_activities.push({
          id: sandboxId(),
          lead_id: leadId,
          actor_id: "sandbox-owner",
          activity_type: "staff_created",
          summary: "Lead created in local sandbox",
          created_at: created,
        });
        return leadId;
      });
      revalidatePath("/admin");
      revalidatePath("/admin/crm");
      redirect(`/admin/crm/${id}`);
    }
    const { db, session } = await writer(["super_admin", "admin"]);
    const firstName = clean(form, "firstName", 80),
      email = clean(form, "email", 254).toLowerCase();
    if (!firstName || !email)
      return { error: "First name and email are required." };
    const row = {
      first_name: firstName,
      last_name: nullable(clean(form, "lastName", 80)),
      email,
      phone: nullable(clean(form, "phone", 30)),
      program_interest: clean(form, "programInterest", 120) || "Not Sure",
      experience_level: nullable(clean(form, "experienceLevel", 120)),
      preferred_contact_method:
        clean(form, "preferredContactMethod", 20) || "Email",
      source: clean(form, "source", 120) || "Staff entry",
      stage: "new_lead",
      contact_consent: form.get("contactConsent") === "on",
      assigned_coach_id: nullable(clean(form, "assignedCoachId", 100)),
      next_follow_up_at: nullable(clean(form, "nextFollowUp", 40)),
    };
    const { data, error } = await db
      .from("crm_leads")
      .insert(row)
      .select("id")
      .single();
    if (error)
      return {
        error: error.message.includes("duplicate")
          ? "A lead with this email already exists."
          : "The lead could not be created.",
      };
    await db
      .from("crm_activities")
      .insert({
        lead_id: data.id,
        actor_id: session.userId,
        activity_type: "staff_created",
        summary: "Lead created by staff",
      });
    await audit(db, session.userId, "create", "crm_lead", data.id, row);
    revalidatePath("/admin");
    revalidatePath("/admin/crm");
    redirect(`/admin/crm/${data.id}`);
  } catch (error) {
    unstable_rethrow(error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "The lead could not be created.",
    };
  }
}

export async function updateLeadStage(form: FormData) {
  const id = clean(form, "id", 100),
    stage = clean(form, "stage", 40);
  const allowed = [
    "new_lead",
    "contact_attempted",
    "contacted",
    "trial_scheduled",
    "trial_completed",
    "membership_offered",
    "enrolled",
    "lost",
  ];
  if (!allowed.includes(stage)) return;
  if (adminSandboxMode()) {
    await mutateSandbox((data) => {
      const lead = data.crm_leads.find((v) => v.id === id);
      if (!lead) return;
      lead.stage = stage;
      lead.updated_at = sandboxNow();
      data.crm_activities.push({
        id: sandboxId(),
        lead_id: id,
        actor_id: "sandbox-owner",
        activity_type: "stage_changed",
        summary: `Pipeline stage changed to ${stage.replaceAll("_", " ")}`,
        created_at: sandboxNow(),
      });
    });
    revalidatePath("/admin");
    revalidatePath("/admin/crm");
    revalidatePath(`/admin/crm/${id}`);
    return;
  }
  const { db, session } = await writer();
  if (session.role === "coach") {
    const { data } = await db
      .from("crm_leads")
      .select("assigned_coach_id")
      .eq("id", id)
      .single();
    if (!data || data.assigned_coach_id !== session.coachProfileId)
      throw new Error("Not authorized.");
  }
  await db
    .from("crm_leads")
    .update({ stage, updated_at: new Date().toISOString() })
    .eq("id", id);
  await db
    .from("crm_activities")
    .insert({
      lead_id: id,
      actor_id: session.userId,
      activity_type: "stage_changed",
      summary: `Pipeline stage changed to ${stage.replaceAll("_", " ")}`,
    });
  await audit(db, session.userId, "update_stage", "crm_lead", id, { stage });
  revalidatePath("/admin");
  revalidatePath("/admin/crm");
  revalidatePath(`/admin/crm/${id}`);
}

export async function addLeadNote(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const leadId = clean(form, "leadId", 100),
      body = clean(form, "body", 5000);
    if (!body) return { error: "Write a note before saving." };
    if (adminSandboxMode()) {
      await mutateSandbox((data) => {
        data.lead_notes.push({
          id: sandboxId(),
          lead_id: leadId,
          author_id: "sandbox-owner",
          body,
          created_at: sandboxNow(),
        });
        data.crm_activities.push({
          id: sandboxId(),
          lead_id: leadId,
          actor_id: "sandbox-owner",
          activity_type: "note_added",
          summary: "A staff note was added",
          created_at: sandboxNow(),
        });
      });
      revalidatePath(`/admin/crm/${leadId}`);
      revalidatePath("/admin");
      return { error: "", success: "Note saved locally." };
    }
    const { db, session } = await writer();
    if (session.role === "coach") {
      const { data } = await db
        .from("crm_leads")
        .select("assigned_coach_id")
        .eq("id", leadId)
        .single();
      if (!data || data.assigned_coach_id !== session.coachProfileId)
        return { error: "You can only add notes to assigned leads." };
    }
    const { error } = await db
      .from("lead_notes")
      .insert({ lead_id: leadId, author_id: session.userId, body });
    if (error) return { error: "The note could not be saved." };
    await db
      .from("crm_activities")
      .insert({
        lead_id: leadId,
        actor_id: session.userId,
        activity_type: "note_added",
        summary: "A staff note was added",
      });
    revalidatePath(`/admin/crm/${leadId}`);
    revalidatePath("/admin");
    return { error: "", success: "Note saved." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "The note could not be saved.",
    };
  }
}

export async function createClass(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const title = clean(form, "title", 160),
      discipline = clean(form, "discipline", 80);
    if (
      !title ||
      !discipline ||
      !clean(form, "startsOn", 10) ||
      !clean(form, "startTime", 8) ||
      !clean(form, "endTime", 8)
    )
      return {
        error: "Name, discipline, date, start time, and end time are required.",
      };
    const row = {
      title,
      discipline,
      coach_id: nullable(clean(form, "coachId", 100)),
      starts_on: clean(form, "startsOn", 10),
      start_time: clean(form, "startTime", 8),
      end_time: clean(form, "endTime", 8),
      recurrence: clean(form, "recurrence", 30) || "none",
      recurrence_until: nullable(clean(form, "recurrenceUntil", 10)),
      weekdays: form.getAll("weekdays").map(Number),
      capacity: Number(clean(form, "capacity", 5)) || null,
      description: nullable(clean(form, "description", 3000)),
      location: nullable(clean(form, "location", 300)),
      ...publication(clean(form,"channel",20)||"draft"),
      entry_kind: clean(form,"entryKind",20)==="event"?"event":"class",
      is_trial_eligible: form.get("trialEligible") === "on",
      booking_eligibility:
        clean(form, "bookingEligibility", 160) || "Members and approved trials",
    };
    if (adminSandboxMode()) {
      await mutateSandbox((data) => {
        const series = {
          id: sandboxId(),
          ...row,
          is_active: true,
          created_at: sandboxNow(),
          updated_at: sandboxNow(),
        };
        data.class_series.push(series);
        data.class_occurrences.push(...sandboxOccurrences(series));
      });
      revalidatePath("/admin/calendar");
    revalidatePath("/admin/app-management");revalidatePath("/member");
      revalidatePath("/schedule");
      return { error: "", success: "Class series saved in the local sandbox." };
    }
    const { db, session } = await writer(["super_admin", "admin"]);
    const { data, error } = await db
      .from("class_series")
      .insert(row)
      .select("id")
      .single();
    if (error)
      return {
        error:
          "The class could not be created. Check the times and recurrence settings.",
      };
    const { error: expansionError } = await db.rpc("expand_class_series", {
      series_uuid: data.id,
    });
    if (expansionError) {
      await db.from("class_series").delete().eq("id", data.id);
      return {
        error:
          "The recurring dates could not be generated. Check the selected weekdays and end date.",
      };
    }
    await audit(db, session.userId, "create", "class_series", data.id, row);
    revalidatePath("/admin/calendar");
    revalidatePath("/admin/app-management");revalidatePath("/member");
    revalidatePath("/schedule");
    return {
      error: "",
      success: "Class series and calendar occurrences saved.",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "The class could not be created.",
    };
  }
}

export async function createMember(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const row = {
      first_name: clean(form, "firstName", 80),
      last_name: clean(form, "lastName", 80),
      email: clean(form, "email", 254).toLowerCase(),
      phone: nullable(clean(form, "phone", 30)),
      status: clean(form, "status", 20) || "active",
      joined_at:
        clean(form, "joinedAt", 10) || new Date().toISOString().slice(0, 10),
      emergency_contact: nullable(clean(form, "emergencyContact", 300)),
      notes: nullable(clean(form, "notes", 3000)),
    };
    if (!row.first_name || !row.last_name || !row.email)
      return { error: "Name and email are required." };
    if (adminSandboxMode()) {
      await mutateSandbox((data) => {
        if (
          data.gym_members.some(
            (v) => String(v.email).toLowerCase() === row.email,
          )
        )
          throw new Error("A member with this email already exists.");
        data.gym_members.push({
          id: sandboxId(),
          ...row,
          created_at: sandboxNow(),
          updated_at: sandboxNow(),
        });
      });
      revalidatePath("/admin/members");
      revalidatePath("/admin");
      return { error: "", success: "Member created locally." };
    }
    const { db, session } = await writer(["super_admin", "admin"]);
    const { data, error } = await db
      .from("gym_members")
      .insert(row)
      .select("id")
      .single();
    if (error)
      return {
        error: error.message.includes("duplicate")
          ? "A member with this email already exists."
          : "The member could not be created.",
      };
    await audit(db, session.userId, "create", "gym_member", data.id, row);
    revalidatePath("/admin/members");
    revalidatePath("/admin");
    return { error: "", success: "Member created." };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "The member could not be created.",
    };
  }
}

async function simpleCreate(
  table: string,
  entity: string,
  row: Record<string, unknown>,
  path: string,
) {
  if (adminSandboxMode()) {
    await mutateSandbox((data) => {
      sandboxTable(data, table).push({
        id: sandboxId(),
        ...row,
        created_at: sandboxNow(),
        updated_at: sandboxNow(),
      });
    });
    revalidatePath(path);
    return;
  }
  const { db, session } = await writer(["super_admin", "admin"]);
  const { data, error } = await db
    .from(table)
    .insert(row)
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  await audit(db, session.userId, "create", entity, data.id, row);
  revalidatePath(path);
}

const articleImageTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

async function saveArticleImage(file: File, slug: string) {
  const extension = articleImageTypes[file.type];
  if (!extension)
    throw new Error("Cover images must be JPG, PNG, or WebP files.");
  if (file.size > 5 * 1024 * 1024)
    throw new Error("The cover image must be 5 MB or smaller.");
  const filename = `${slug}-${sandboxId()}.${extension}`;
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (adminSandboxMode()) {
    const directory = path.join(process.cwd(), ".local", "article-images");
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), bytes, { mode: 0o600 });
    return `/api/article-images/${filename}`;
  }
  const db = createSupabaseAdmin();
  if (!db) throw new Error("Article image storage is not configured.");
  const bucketName = "article-images";
  const { data: bucket } = await db.storage.getBucket(bucketName);
  if (!bucket) {
    const { error: bucketError } = await db.storage.createBucket(bucketName, {
      public: true,
      fileSizeLimit: 5 * 1024 * 1024,
      allowedMimeTypes: Object.keys(articleImageTypes),
    });
    if (bucketError)
      throw new Error("Article image storage could not be prepared.");
  }
  const { error } = await db.storage
    .from(bucketName)
    .upload(filename, bytes, { contentType: file.type, upsert: false });
  if (error) throw new Error("The cover image could not be uploaded.");
  return db.storage.from(bucketName).getPublicUrl(filename).data.publicUrl;
}

export async function createBlogPost(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    await requireStaff(["super_admin", "admin"]);
    const status = clean(form, "status", 20) || "draft";
    if (!["draft", "published"].includes(status))
      return { error: "Choose draft or publish." };
    const slug = clean(form, "slug", 160)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const title = clean(form, "title", 220),
      excerpt = clean(form, "excerpt", 500),
      body = clean(form, "body", 30000);
    const heroImageAlt = clean(form, "heroImageAlt", 240);
    const image = form.get("heroImage");
    if (!slug || !title || !excerpt || !body)
      return {
        error: "Title, introduction, article body, and URL are required.",
      };
    if (!heroImageAlt)
      return { error: "Add a short image description for accessibility." };
    if (!(image instanceof File) || image.size === 0)
      return { error: "Add a cover image before saving the article." };
    const heroImageUrl = await saveArticleImage(image, slug);
    const row = {
      slug,
      title,
      excerpt,
      body,
      category: clean(form, "category", 80) || "Training",
      tags: clean(form, "tags", 500)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
      hero_image_url: heroImageUrl,
      hero_image_alt: heroImageAlt,
      status,
      published_at: status === "published" ? new Date().toISOString() : null,
    };
    await simpleCreate("blog_posts", "blog_post", row, "/admin/content");
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    return {
      error: "",
      success: status === "published" ? "Article published." : "Draft saved.",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Article could not be saved.",
    };
  }
}
export async function createPartner(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const row = {
      name: clean(form, "name", 160),
      partner_type: clean(form, "partnerType", 40) || "Sponsor",
      website_url: nullable(clean(form, "websiteUrl", 500)),
      logo_url: nullable(clean(form, "logoUrl", 500)),
      description: nullable(clean(form, "description", 2000)),
      is_public: form.get("isPublic") === "on",
    };
    if (!row.name) return { error: "Partner name is required." };
    await simpleCreate("partners", "partner", row, "/admin/partners");
    return { error: "", success: "Partner saved." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Partner could not be saved.",
    };
  }
}
export async function createAffiliation(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const row = {
      name: clean(form, "name", 160),
      affiliation_type:
        clean(form, "affiliationType", 100) || "Professional Affiliation",
      website_url: nullable(clean(form, "websiteUrl", 500)),
      logo_url: nullable(clean(form, "logoUrl", 500)),
      description: nullable(clean(form, "description", 2000)),
      verified_on: nullable(clean(form, "verifiedOn", 10)),
      is_public: form.get("isPublic") === "on",
    };
    if (!row.name) return { error: "Affiliation name is required." };
    await simpleCreate(
      "affiliations",
      "affiliation",
      row,
      "/admin/affiliations",
    );
    return { error: "", success: "Affiliation saved." };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Affiliation could not be saved.",
    };
  }
}

export async function updateCoach(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const session = await requireStaff();
    const id = clean(form, "id", 100);
    if (session.role === "coach" && id !== session.coachProfileId)
      return { error: "You can only edit your own profile." };
    const photo = form.get("photo");
    const uploadedPhotoUrl = photo instanceof File && photo.size > 0
      ? await saveProfileImage(photo, `coach-${id}`)
      : null;
    const row = {
      display_name: clean(form, "displayName", 120),
      title: clean(form, "title", 120),
      bio: nullable(clean(form, "bio", 5000)),
      disciplines: clean(form, "disciplines", 500)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
      credentials: clean(form, "credentials", 1000)
        .split("\n")
        .map((v) => v.trim())
        .filter(Boolean),
      photo_url: uploadedPhotoUrl || nullable(clean(form, "photoUrl", 500)),
      instagram_url: nullable(clean(form, "instagramUrl", 500)),
      is_public: form.get("isPublic") === "on",
      updated_at: new Date().toISOString(),
    };
    if (!row.display_name) return { error: "Display name is required." };
    if (adminSandboxMode()) {
      await mutateSandbox((data) => {
        const coach = data.coach_profiles.find((v) => v.id === id);
        if (!coach) throw new Error("Coach profile not found.");
        Object.assign(coach, row);
      });
      revalidatePath("/admin/coaches");
      revalidatePath("/coaches");
      return { error: "", success: "Coach profile updated locally." };
    }
    const db = createSupabaseAdmin();
    if (!db) return { error: "Admin database access is not configured." };
    const { error } = await db.from("coach_profiles").update(row).eq("id", id);
    if (error) return { error: "Coach profile could not be saved." };
    await audit(db, session.userId, "update", "coach_profile", id, row);
    revalidatePath("/admin/coaches");
    revalidatePath("/coaches");
    return { error: "", success: "Coach profile updated." };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Coach profile could not be saved.",
    };
  }
}

export async function createStaffProfile(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const id = clean(form, "userId", 100),
      role = clean(form, "role", 20);
    if (!id || !["super_admin", "admin", "coach"].includes(role))
      return { error: "A user ID and valid role are required." };
    const row = {
      id,
      display_name: clean(form, "displayName", 120),
      role,
      coach_profile_id: nullable(clean(form, "coachProfileId", 100)),
      mfa_required: !adminSandboxMode(),
      is_active: true,
    };
    if (adminSandboxMode()) {
      await mutateSandbox((data) =>
        data.admin_profiles.push({
          ...row,
          created_at: sandboxNow(),
          updated_at: sandboxNow(),
        }),
      );
      revalidatePath("/admin/users");
      return { error: "", success: "Sandbox staff profile created." };
    }
    const { db, session } = await writer(["super_admin"]);
    const { error } = await db.from("admin_profiles").insert(row);
    if (error) return { error: error.message };
    await audit(db, session.userId, "create", "admin_profile", id, { role });
    revalidatePath("/admin/users");
    return {
      error: "",
      success: "Staff access created. MFA is required on first sign-in.",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Staff access could not be created.",
    };
  }
}

export async function scheduleTrial(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const leadId = clean(form, "leadId", 100),
      occurrenceId = clean(form, "occurrenceId", 100);
    if (!leadId || !occurrenceId)
      return { error: "Choose a trial-eligible class." };
    if (adminSandboxMode()) {
      await mutateSandbox((data) => {
        if (
          data.trial_bookings.some(
            (v) => v.lead_id === leadId && v.occurrence_id === occurrenceId,
          )
        )
          throw new Error("This trial is already booked.");
        const lead = data.crm_leads.find((v) => v.id === leadId),
          occurrence = data.class_occurrences.find(
            (v) => v.id === occurrenceId,
          );
        if (!lead || !occurrence)
          throw new Error("The lead or class is no longer available.");
        data.trial_bookings.push({
          id: sandboxId(),
          lead_id: leadId,
          occurrence_id: occurrenceId,
          status: "scheduled",
          created_by: "sandbox-owner",
          created_at: sandboxNow(),
        });
        lead.stage = "trial_scheduled";
        lead.updated_at = sandboxNow();
        data.crm_activities.push({
          id: sandboxId(),
          lead_id: leadId,
          actor_id: "sandbox-owner",
          activity_type: "trial_scheduled",
          summary: "Trial class scheduled",
          created_at: sandboxNow(),
        });
      });
      revalidatePath(`/admin/crm/${leadId}`);
      revalidatePath("/admin");
      return { error: "", success: "Trial class scheduled locally." };
    }
    const { db, session } = await writer();
    const [{ data: lead }, { data: occurrence }] = await Promise.all([
      db
        .from("crm_leads")
        .select("assigned_coach_id")
        .eq("id", leadId)
        .single(),
      db
        .from("class_occurrences")
        .select("id,starts_at,class_series!inner(is_trial_eligible,is_active)")
        .eq("id", occurrenceId)
        .eq("is_cancelled", false)
        .single(),
    ]);
    if (!lead || !occurrence)
      return { error: "The lead or class is no longer available." };
    if (
      session.role === "coach" &&
      lead.assigned_coach_id !== session.coachProfileId
    )
      return { error: "You can only schedule trials for assigned leads." };
    const series = Array.isArray(occurrence.class_series)
      ? occurrence.class_series[0]
      : occurrence.class_series;
    if (
      !series?.is_trial_eligible ||
      !series?.is_active ||
      new Date(occurrence.starts_at) <= new Date()
    )
      return { error: "Choose a future trial-eligible class." };
    const { error } = await db
      .from("trial_bookings")
      .insert({
        lead_id: leadId,
        occurrence_id: occurrenceId,
        status: "scheduled",
        created_by: session.userId,
      });
    if (error)
      return {
        error: error.message.includes("duplicate")
          ? "This trial is already booked."
          : "The trial could not be scheduled.",
      };
    await db
      .from("crm_leads")
      .update({
        stage: "trial_scheduled",
        updated_at: new Date().toISOString(),
      })
      .eq("id", leadId);
    await db
      .from("crm_activities")
      .insert({
        lead_id: leadId,
        actor_id: session.userId,
        activity_type: "trial_scheduled",
        summary: "Trial class scheduled",
      });
    await audit(db, session.userId, "schedule_trial", "crm_lead", leadId, {
      occurrence_id: occurrenceId,
    });
    revalidatePath(`/admin/crm/${leadId}`);
    revalidatePath("/admin");
    return { error: "", success: "Trial class scheduled." };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "The trial could not be scheduled.",
    };
  }
}

export async function recordAttendance(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const occurrenceId = clean(form, "occurrenceId", 100),
      memberId = clean(form, "memberId", 100),
      status = clean(form, "status", 20);
    if (
      !occurrenceId ||
      !memberId ||
      !["present", "late", "excused", "absent"].includes(status)
    )
      return { error: "Choose a class, member, and attendance status." };
    if (adminSandboxMode()) {
      await mutateSandbox((data) => {
        const existing = data.class_attendance.find(
          (v) => v.occurrence_id === occurrenceId && v.member_id === memberId,
        );
        if (existing) {
          existing.status = status;
          existing.recorded_by = "sandbox-owner";
        } else
          data.class_attendance.push({
            id: sandboxId(),
            occurrence_id: occurrenceId,
            member_id: memberId,
            lead_id: null,
            status,
            recorded_by: "sandbox-owner",
            created_at: sandboxNow(),
          });
      });
      revalidatePath("/admin/attendance");
      return { error: "", success: "Attendance recorded locally." };
    }
    const { db, session } = await writer();
    const { data: occurrence } = await db
      .from("class_occurrences")
      .select("coach_id,class_series(coach_id)")
      .eq("id", occurrenceId)
      .single();
    if (!occurrence)
      return { error: "That class occurrence no longer exists." };
    const series = Array.isArray(occurrence.class_series)
      ? occurrence.class_series[0]
      : occurrence.class_series;
    if (
      session.role === "coach" &&
      occurrence.coach_id !== session.coachProfileId &&
      series?.coach_id !== session.coachProfileId
    )
      return {
        error: "You can only record attendance for your assigned classes.",
      };
    const { data: existing } = await db
      .from("class_attendance")
      .select("id")
      .eq("occurrence_id", occurrenceId)
      .eq("member_id", memberId)
      .maybeSingle();
    const mutation = existing
      ? db
          .from("class_attendance")
          .update({ status, recorded_by: session.userId })
          .eq("id", existing.id)
      : db
          .from("class_attendance")
          .insert({
            occurrence_id: occurrenceId,
            member_id: memberId,
            status,
            recorded_by: session.userId,
          });
    const { error } = await mutation;
    if (error) return { error: "Attendance could not be recorded." };
    await audit(
      db,
      session.userId,
      existing ? "update_attendance" : "record_attendance",
      "class_occurrence",
      occurrenceId,
      { member_id: memberId, status },
    );
    revalidatePath("/admin/attendance");
    return { error: "", success: "Attendance recorded." };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Attendance could not be recorded.",
    };
  }
}
