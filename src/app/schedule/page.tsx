import {PublicAnnouncements} from "@/components/public-announcements";
import { PageIntro } from "@/components/ui";
import { Schedule } from "@/components/schedule";
import { metadata as meta } from "@/lib/seo";
import { getPublicSchedule } from "@/lib/public-content";
export const dynamic = "force-dynamic";
export const metadata = meta(
  "Schedule & Events",
  "Explore Campo MMA’s weekly schedule and upcoming events. Class times currently shown are samples only.",
  "/schedule",
);
export default async function SchedulePage() {
  const schedule = await getPublicSchedule();
  return (
    <>
      <PublicAnnouncements/>
      <PageIntro
        eyebrow="Show up. Build consistency."
        title="Schedule & events."
      >
        <p>
          Find your discipline. Plan your week. Confirmed academy sessions will
          be published here when available.
        </p>
      </PageIntro>
      <div className="wrap page-content">
        <Schedule {...schedule} />
      </div>
    </>
  );
}
