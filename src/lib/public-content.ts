import "server-only";
import { createSupabaseServer } from "@/lib/supabase/server";
import {
  classes as sampleClasses,
  events,
  type ClassSession,
  type GymEvent,
} from "@/data/schedule";
import { visibleArticles, categories, type Article } from "@/data/articles";
import { coaches as verifiedCoaches, type Coach } from "@/data/coaches";
import { adminSandboxMode, getSandboxData } from "@/lib/admin/sandbox";

const disciplineSlug: Record<string, string> = {
  MMA: "mma",
  "Brazilian Jiu-Jitsu": "bjj",
  "Muay Thai": "muay-thai",
  Kickboxing: "kickboxing",
  Conditioning: "conditioning",
  "Private Training": "private",
  "Special Events": "event",
};
const mondayIndex = (value: string) =>
  (new Date(`${value}T12:00:00Z`).getUTCDay() + 6) % 7;

function coachRows(rows: Array<Record<string, unknown>>): Coach[] {
  return rows
    .filter((row) => row.is_public !== false)
    .map((row) => {
      const slug = String(row.slug || row.id);
      const verified = verifiedCoaches.find((coach) => coach.id === slug);
      return {
        id: slug,
        name: String(row.display_name || verified?.name || "Campo MMA Coach"),
        role: String(row.title || verified?.role || "Coach"),
        disciplines: Array.isArray(row.disciplines)
          ? row.disciplines.map(String)
          : verified?.disciplines || [],
        photo: row.photo_url ? String(row.photo_url) : verified?.photo || null,
        bio: String(row.bio || verified?.bio || ""),
        credentials: Array.isArray(row.credentials)
          ? row.credentials.map(String)
          : verified?.credentials || [],
        competitionBackground: verified?.competitionBackground || null,
        competitionResults: verified?.competitionResults,
        recordUrl: verified?.recordUrl || null,
        instagram: row.instagram_url
          ? String(row.instagram_url)
          : verified?.instagram || null,
        profileReady: true,
      };
    });
}

export async function getPublicCoaches(): Promise<Coach[]> {
  if (adminSandboxMode()) {
    const rows = (await getSandboxData()).coach_profiles
      .slice()
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order));
    return coachRows(rows);
  }
  const db = await createSupabaseServer();
  if (!db) return verifiedCoaches;
  const { data, error } = await db
    .from("coach_profiles")
    .select("*")
    .eq("is_public", true)
    .order("sort_order");
  return error || !data?.length
    ? verifiedCoaches
    : coachRows(data as Array<Record<string, unknown>>);
}

function seriesToClasses(data: Array<Record<string, unknown>>): ClassSession[] {
  return data.flatMap((row) => {
    const weekdays = Array.isArray(row.weekdays)
      ? row.weekdays.map(Number)
      : [];
    const days =
      row.recurrence === "selected_weekdays" && weekdays.length
        ? weekdays
        : [mondayIndex(String(row.starts_on))];
    return days.map((day): ClassSession => ({
      id: `${row.id}-${day}`,
      title: String(row.title),
      discipline: disciplineSlug[String(row.discipline)] || "event",
      coach: row.coach_id ? String(row.coach_id) : null,
      day,
      startTime: String(row.start_time).slice(0, 5),
      endTime: String(row.end_time).slice(0, 5),
      level: "All levels",
      description: row.description
        ? String(row.description)
        : "Contact Campo MMA for class details.",
      location: row.location ? String(row.location) : null,
      bookingUrl: null,
      capacity: row.capacity ? Number(row.capacity) : null,
      isPublic: true,
    }));
  });
}

function eventRows(rows:Array<Record<string,unknown>>,series:Array<Record<string,unknown>>):GymEvent[]{return rows.flatMap(o=>{const r=series.find(s=>s.id===o.series_id);return !r||r.entry_kind!=="event"||o.is_cancelled?[]:[{id:String(o.id),slug:String(o.id),title:String(o.title_override||r.title),type:"Gym event" as const,startAt:String(o.starts_at),endAt:String(o.ends_at),location:String(o.location_override||r.location||"")||null,description:String(r.description||""),registrationUrl:null,isPublic:true,isSample:false}];});}
export async function getPublicSchedule():Promise<{classes:ClassSession[];events:GymEvent[];isSample:boolean}>{
 if(adminSandboxMode()){
  const local=await getSandboxData(),series=local.class_series.filter(v=>v.is_public&&v.is_active);
  return {classes:seriesToClasses(series.filter(s=>s.entry_kind!=="event")),events:eventRows(local.class_occurrences.filter(o=>String(o.starts_at)>=new Date().toISOString()),series),isSample:false};
 }
 const db=await createSupabaseServer();if(!db)return {classes:sampleClasses,events,isSample:true};
 const [{data,error},occurrences]=await Promise.all([
 db.from("class_series").select("*").eq("is_public",true).eq("is_active",true).order("start_time"),
 db.from("class_occurrences").select("*,class_series!inner(is_public,is_active,entry_kind)").eq("class_series.is_public",true).eq("class_series.is_active",true).eq("class_series.entry_kind","event").eq("is_cancelled",false).gte("starts_at",new Date().toISOString()).order("starts_at").limit(100)]);
 if(error||occurrences.error)return {classes:[],events:[],isSample:false};
 return {classes:seriesToClasses((data||[]).filter(r=>r.entry_kind!=="event")),events:eventRows(occurrences.data||[],data||[]),isSample:false};
}

function postToArticle(row: Record<string, unknown>): Article {
  const category = categories.includes(
    row.category as (typeof categories)[number],
  )
    ? (row.category as Article["category"])
    : "Training";
  const body = String(row.body || "");
  return {
    slug: String(row.slug),
    title: String(row.title),
    author: "Campo MMA",
    publishedAt: row.published_at
      ? String(row.published_at).slice(0, 10)
      : null,
    updatedAt: row.updated_at ? String(row.updated_at).slice(0, 10) : null,
    heroImage: row.hero_image_url ? String(row.hero_image_url) : null,
    heroImageAlt: row.hero_image_alt ? String(row.hero_image_alt) : "",
    category,
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    excerpt: String(row.excerpt),
    readingMinutes: Math.max(1, Math.ceil(body.split(/\s+/).length / 220)),
    artLabel: String(row.title)
      .split(" ")
      .slice(0, 2)
      .join(" / ")
      .toUpperCase(),
    content: [{ id: "article", heading: "From Campo MMA", body }],
    seoTitle: String(row.seo_title || row.title),
    seoDescription: String(row.seo_description || row.excerpt),
    ogImage: row.hero_image_url ? String(row.hero_image_url) : null,
    status: "published",
  };
}

export async function getPublicArticles() {
  if (adminSandboxMode()) {
    const local = await getSandboxData();
    const posts = local.blog_posts
      .filter((v) => v.status === "published")
      .sort((a, b) =>
        String(b.published_at).localeCompare(String(a.published_at)),
      );
    return posts.length
      ? { articles: posts.map(postToArticle), hasLiveContent: true }
      : { articles: visibleArticles, hasLiveContent: false };
  }
  const db = await createSupabaseServer();
  if (!db) return { articles: visibleArticles, hasLiveContent: false };
  const { data } = await db
    .from("blog_posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (!data?.length)
    return { articles: visibleArticles, hasLiveContent: false };
  return {
    articles: data.map((row) => postToArticle(row as Record<string, unknown>)),
    hasLiveContent: true,
  };
}

export async function getPublicArticle(slug: string) {
  if (adminSandboxMode()) {
    const post = (await getSandboxData()).blog_posts.find(
      (v) => v.slug === slug && v.status === "published",
    );
    if (post) return postToArticle(post);
  }
  const db = await createSupabaseServer();
  if (db) {
    const { data } = await db
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    if (data) return postToArticle(data as Record<string, unknown>);
  }
  return visibleArticles.find((article) => article.slug === slug) || null;
}
