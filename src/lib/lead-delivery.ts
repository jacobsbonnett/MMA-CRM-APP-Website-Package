import "server-only";
import { createClient } from "@supabase/supabase-js";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import type { Lead } from "./leads";
import { adminSandboxMode, mutateSandbox, sandboxId, sandboxNow } from "./admin/sandbox";
export type DeliveryMode = "supabase" | "local" | "unconfigured";
export function leadDeliveryMode(): DeliveryMode {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )
    return "supabase";
  if (process.env.NODE_ENV === "development") return "local";
  return "unconfigured";
}
export async function deliverLead(data: Lead) {
  const mode = leadDeliveryMode();
  const payload = {
    first_name: data.firstName,
    last_name: data.lastName,
    email: data.email.toLowerCase(),
    phone: data.phone || null,
    program_interest: data.programInterest,
    experience_level: data.experienceLevel,
    preferred_contact_method: data.preferredContactMethod,
    message: data.message || null,
    contact_consent: data.consent,
    source: "Campo MMA website / Start Training",
  };
  if (mode === "unconfigured") throw new Error("UNCONFIGURED");
  if (mode === "local") {
    const dir = path.join(process.cwd(), ".local");
    await mkdir(dir, { recursive: true });
    await appendFile(
      path.join(dir, "training-inquiries.jsonl"),
      JSON.stringify({
        ...payload,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        mode: "local-development",
      }) + "\n",
      { encoding: "utf8", mode: 0o600 },
    );
    if(adminSandboxMode())await mutateSandbox(store=>{
      const existing=store.crm_leads.find(item=>String(item.email).toLowerCase()===data.email.toLowerCase());
      const created=sandboxNow();
      if(existing){Object.assign(existing,{first_name:data.firstName,last_name:data.lastName,email:data.email.toLowerCase(),phone:data.phone||null,program_interest:data.programInterest,experience_level:data.experienceLevel,preferred_contact_method:data.preferredContactMethod,message:data.message||null,contact_consent:data.consent,source:"Campo MMA website / Start Training",stage:"new_lead",updated_at:created});}
      else store.crm_leads.push({id:sandboxId(),first_name:data.firstName,last_name:data.lastName,email:data.email.toLowerCase(),phone:data.phone||null,program_interest:data.programInterest,experience_level:data.experienceLevel,preferred_contact_method:data.preferredContactMethod,message:data.message||null,contact_consent:data.consent,marketing_consent:false,source:"Campo MMA website / Start Training",stage:"new_lead",assigned_coach_id:null,last_contact_at:null,next_follow_up_at:null,created_at:created,updated_at:created});
      const lead=existing||store.crm_leads.at(-1)!;
      store.crm_activities.push({id:sandboxId(),lead_id:lead.id,actor_id:null,activity_type:"website_inquiry",summary:"New training inquiry received",created_at:created});
      store.staff_tasks.push({id:sandboxId(),title:"Follow up with new lead",description:"Contact using their preferred method.",lead_id:lead.id,assigned_to:null,due_at:new Date(Date.now()+86400000).toISOString(),completed_at:null,created_at:created});
      store.notifications.push({id:sandboxId(),recipient_id:"sandbox-owner",title:"New training lead",body:`${data.firstName} submitted a training inquiry`,href:`/admin/crm/${lead.id}`,read_at:null,created_at:created});
    });
    return mode;
  }
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { error } = await db.rpc("submit_training_lead", { payload });
  if (error)
    throw new Error(
      error.message.includes("RATE_LIMIT") ? "RATE_LIMIT" : "DELIVERY_FAILED",
    );
  return mode;
}
// Add a provider implementation here for Resend/SendGrid or a CRM. Keep credentials server-only;
// return success only after the selected destination has accepted the inquiry.
