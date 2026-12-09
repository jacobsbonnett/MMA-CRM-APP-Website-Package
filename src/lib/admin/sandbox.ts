import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type SandboxRecord = Record<string, unknown> & { id: string };
export type SandboxData = {
 academy_announcements:SandboxRecord[];
  academy_modalities: SandboxRecord[];
  member_enrollments: SandboxRecord[];
  coach_profiles: SandboxRecord[];
  admin_profiles: SandboxRecord[];
  crm_leads: SandboxRecord[];
  lead_notes: SandboxRecord[];
  crm_activities: SandboxRecord[];
  staff_tasks: SandboxRecord[];
  notifications: SandboxRecord[];
  gym_members: SandboxRecord[];
  member_notes: SandboxRecord[];
  memberships: SandboxRecord[];
  class_series: SandboxRecord[];
  class_occurrences: SandboxRecord[];
  trial_bookings: SandboxRecord[];
  class_attendance: SandboxRecord[];
  blog_posts: SandboxRecord[];
  partners: SandboxRecord[];
  affiliations: SandboxRecord[];
  business_settings: SandboxRecord[];
  audit_log: SandboxRecord[];
};

export function adminSandboxMode() {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.ADMIN_SANDBOX_MODE !== "false" &&
    !(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    )
  );
}

const sandboxPath = () =>
  path.join(process.cwd(), ".local", "admin-sandbox.json");
const now = () => new Date().toISOString();
const sampleMember = (): SandboxRecord => ({
  id: "sample-alex-cutler",
  first_name: "Alex",
  last_name: "Cutler",
  email: "alex.cutler@example.test",
  phone: null,
  status: "active",
  joined_at: "2026-12-02",
  emergency_contact: "Sample profile — not recorded",
  age: 25,
  weight_lbs: 265,
  is_sample: true,
  created_at: now(),
  updated_at: now(),
});
const initialData = (): SandboxData => ({
 academy_announcements:[], 
  academy_modalities: ["MMA","Brazilian Jiu-Jitsu","Muay Thai","Kickboxing","Wrestling","Conditioning","Private Training","Special Events"].map(name=>({id:name,name,is_active:true})),
  member_enrollments: [],
  coach_profiles: [
    {
      id: "sandbox-coach-ryder",
      slug: "ryder-campo",
      display_name: "Ryder Campo",
      title: "Professional MMA Fighter & Striking Instructor",
      bio: "Ryder is an active professional featherweight, Brazilian Jiu-Jitsu brown belt, and striking instructor. He combines Muay Thai and MMA striking with submission-focused grappling, bringing live competition experience into practical, pressure-tested coaching. He teaches group classes and offers private coaching for aspiring fighters and students seeking individualized development.",
      disciplines: ["MMA", "Brazilian Jiu-Jitsu", "Muay Thai", "Kickboxing"],
      credentials: [
        "Undefeated 1–0 professional MMA featherweight",
        "Seven-fight MMA win streak",
        "Brazilian Jiu-Jitsu brown belt",
        "2025 IBJJF Denver No-Gi gold medalist — brown belt, Adult lightweight",
        "2025 IBJJF Denver No-Gi bronze medalist — brown belt, Adult open class",
        "2023 IBJJF Denver International Open gold medalist — purple belt, Master 1 lightweight",
        "2023 IBJJF Denver International Open silver medalist — purple belt, Master 1 open class",
        "2023 IBJJF Denver No-Gi silver medalist — purple belt, Master 1 lightweight",
        "2023 IBJJF Denver No-Gi silver medalist — purple belt, Master 1 open class",
        "2022 IBJJF Denver International Open bronze medalist — purple belt, Adult lightweight",
        "2021 IBJJF Boise International Open bronze medalist — purple belt, Adult lightweight",
        "2021 IBJJF Boise No-Gi silver medalist — purple belt, Adult lightweight",
        "2020 IBJJF American No-Gi silver medalist — blue belt, Adult featherweight",
      ],
      photo_url: "/images/ryder/competition.png",
      instagram_url: null,
      is_public: true,
      sort_order: 10,
      created_at: now(),
      updated_at: now(),
    },
    {
      id: "sandbox-coach-alex",
      slug: "alex-johnson",
      display_name: "Alex Johnson",
      title: "Coach",
      bio: "Alex is a Brazilian Jiu-Jitsu black belt and accomplished competitor with national and world-level podium finishes as a brown belt. His competitive background also includes two amateur middleweight championships.",
      disciplines: ["Brazilian Jiu-Jitsu", "MMA"],
      credentials: [
        "Brazilian Jiu-Jitsu black belt",
        "Undefeated 5–0 amateur MMA record",
        "American Nationals gold medalist — brown belt",
        "IBJJF World Championship bronze medalist — brown belt",
        "Steel Fist amateur middleweight champion",
        "Fierce Fighting amateur middleweight champion",
      ],
      photo_url: "/images/alex/johnson.png",
      instagram_url: null,
      is_public: true,
      sort_order: 20,
      created_at: now(),
      updated_at: now(),
    },
  ],
  admin_profiles: [
    {
      id: "sandbox-owner",
      display_name: "Campo Owner",
      role: "super_admin",
      coach_profile_id: null,
      is_active: true,
      mfa_required: false,
      created_at: now(),
      updated_at: now(),
    },
  ],
  crm_leads: [],
  lead_notes: [],
  crm_activities: [],
  staff_tasks: [],
  notifications: [],
  gym_members: [sampleMember()],
  member_notes: [],
  memberships: [],
  class_series: [],
  class_occurrences: [],
  trial_bookings: [],
  class_attendance: [],
  blog_posts: [],
  partners: [],
  affiliations: [],
  business_settings: [],
  audit_log: [],
});

export async function getSandboxData(): Promise<SandboxData> {
  if (!adminSandboxMode()) return initialData();
  try {
    const data = {...initialData(),...JSON.parse(await readFile(sandboxPath(), "utf8"))} as SandboxData;
    if (!data.gym_members.some((member) => member.id === "sample-alex-cutler")) data.gym_members.unshift(sampleMember());
    return data;
  } catch {
    const data = initialData();
    await saveSandboxData(data);
    return data;
  }
}

export async function saveSandboxData(data: SandboxData) {
  if (!adminSandboxMode()) throw new Error("Local admin sandbox is disabled.");
  await mkdir(path.dirname(sandboxPath()), { recursive: true });
  await writeFile(sandboxPath(), JSON.stringify(data, null, 2), {
    encoding: "utf8",
    mode: 0o600,
  });
}

export async function mutateSandbox<T>(
  mutation: (data: SandboxData) => T | Promise<T>,
) {
  const data = await getSandboxData();
  const result = await mutation(data);
  await saveSandboxData(data);
  return result;
}

export const sandboxId = () => crypto.randomUUID();
export const sandboxNow = now;
