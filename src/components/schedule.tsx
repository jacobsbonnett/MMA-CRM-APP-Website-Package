"use client";
import { useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import {
  days,
  scheduleCategories,
  scheduleSettings,
  type ClassSession,
  type GymEvent,
} from "@/data/schedule";
import { coaches } from "@/data/coaches";
import { academyDay, displayTime, filterClasses } from "@/lib/schedule";
export function ClassCard({ item, isSample = scheduleSettings.isSample }: { item: ClassSession; isSample?: boolean }) {
  return (
    <article className="class-card">
      <p className="class-time">
        {displayTime(item.startTime)} – {displayTime(item.endTime)}
      </p>
      <h4>{item.title}</h4>
      <p>{item.level}</p>
      <details>
        <summary>Class details</summary>
        <p>{item.description}</p>
        <p>
          Coach:{" "}
          {coaches.find((c) => c.id === item.coach)?.name || "To be confirmed"}
        </p>
        <p>Location: {item.location || "To be announced"}</p>
        {item.capacity !== null && <p>Capacity: {item.capacity}</p>}
        {!isSample && item.bookingUrl && (
          <a className="class-book" href={item.bookingUrl}>
            Book this class ↗
          </a>
        )}
        {isSample && (
          <p>Sample only. This is not an actual scheduled class.</p>
        )}
      </details>
    </article>
  );
}
export function SchedulePreview({ discipline, classes, isSample = scheduleSettings.isSample }: { discipline?: string; classes?: ClassSession[]; isSample?: boolean }) {
  const preview = filterClasses({ discipline }, classes).slice(0, 3);
  return (
    <>
      <div className="notice">
        <strong>
          {isSample
            ? "Sample training week"
            : "Upcoming weekly classes"}
        </strong>
        <span>
          {isSample
            ? "Illustrative times only. Our confirmed class schedule is coming soon."
            : "Explore your weekly training options. Visit the full schedule for details."}
        </span>
      </div>
      {preview.length ? (
        <div className="preview-classes">
          {preview.map((c) => (
            <article className="preview-class" key={c.id}>
              <div>
                <span>{days[c.day]}</span>
                <span>{displayTime(c.startTime)}</span>
              </div>
              <h3>{c.title}</h3>
              <p>
                {c.level} ·{" "}
                {isSample ? "Sample class" : "Weekly class"}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>Classes are taking shape.</h3>
          <p>Confirmed sessions will appear here when available.</p>
        </div>
      )}
    </>
  );
}
export function EventCard({ event }: { event: GymEvent }) {
  const date = new Intl.DateTimeFormat("en-US", {
    timeZone: scheduleSettings.timeZone,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(event.startAt));
  return (
    <article className="event-card">
      <p className="eyebrow">
        {event.type}
        {event.isSample ? " / Sample event" : ""}
      </p>
      <p className="event-date">
        <time dateTime={event.startAt}>{date}</time>
      </p>
      <h3>{event.title}</h3>
      {event.location && (
        <p>
          <MapPin size={15} aria-hidden /> {event.location}
        </p>
      )}
      <p>{event.description}</p>
      {!event.isSample && event.registrationUrl && (
        <a className="button" href={event.registrationUrl}>
          Registration <ArrowUpRight size={17} />
        </a>
      )}
      {!event.isSample && (
        <a
          className="text-link"
          href={`/api/calendar?event=${encodeURIComponent(event.id)}`}
        >
          Add to calendar <CalendarDays size={17} />
        </a>
      )}
    </article>
  );
}
function subscribeToDay(callback: () => void) {
  const timer = setInterval(callback, 60000);
  return () => clearInterval(timer);
}
export function Schedule({ classes: sourceClasses, events: sourceEvents, isSample = scheduleSettings.isSample }: { classes?: ClassSession[]; events?: GymEvent[]; isSample?: boolean }) {
  const [chosenDay, setDay] = useState<number | null>(null);
  const today = useSyncExternalStore(subscribeToDay, academyDay, () => -1);
  const day = chosenDay ?? (today < 0 ? null : today);
  const [discipline, setDiscipline] = useState("");
  const [coach, setCoach] = useState("");
  const [level, setLevel] = useState("");
  const filtered = filterClasses({ discipline, coach, level }, sourceClasses);
  const dayClasses = filtered.filter((c) => c.day === day);
  const visibleEvents = (sourceEvents || []).filter(
    (e) => e.isPublic && new Date(e.endAt) >= new Date(),
  );
  return (
    <>
      <div className="notice">
        <strong>
          {isSample
            ? "Sample schedule — not actual class times."
            : "Weekly training schedule"}
        </strong>
        <span>
          {isSample
            ? "Explore the schedule format. Class times, locations, and coach assignments have not been confirmed."
            : "Times are shown in the academy’s Mountain Time zone."}
        </span>
      </div>
      <div className="filters">
        <div className="filter">
          <label htmlFor="discipline-filter">Discipline</label>
          <select
            id="discipline-filter"
            value={discipline}
            onChange={(e) => setDiscipline(e.target.value)}
          >
            <option value="">All disciplines</option>
            {scheduleCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="filter">
          <label htmlFor="coach-filter">Coach</label>
          <select
            id="coach-filter"
            value={coach}
            onChange={(e) => setCoach(e.target.value)}
          >
            <option value="">All coaches</option>
            {coaches.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="filter">
          <label htmlFor="level-filter">Experience</label>
          <select
            id="level-filter"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="">All experience levels</option>
            {["Beginner", "All levels", "Advanced"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        {(discipline || coach || level) && (
          <button
            className="filter-reset"
            onClick={() => {
              setDiscipline("");
              setCoach("");
              setLevel("");
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      <div className="schedule-summary">
        <p role="status">
          {filtered.length} matching{" "}
          {filtered.length === 1 ? "class" : "classes"} in the week
        </p>
        <p>Mountain Time · Weekly view</p>
      </div>
      <div className="week-grid">
        {days.map((name, i) => (
          <section className="week-column" key={name}>
            <h3>
              {name.slice(0, 3)}
              {today === i && <span className="today-tag">Today</span>}
            </h3>
            {filtered
              .filter((c) => c.day === i)
              .map((c) => (
                <ClassCard item={c} isSample={isSample} key={c.id} />
              ))}
            {!filtered.some((c) => c.day === i) && (
              <p className="empty-day">No matching classes</p>
            )}
          </section>
        ))}
      </div>
      <div className="mobile-schedule">
        <div className="day-selector" aria-label="Select schedule day">
          {days.map((name, i) => (
            <button
              key={name}
              aria-label={name + (today === i ? ", today" : "")}
              data-today={today === i}
              aria-pressed={day === i}
              onClick={() => setDay(i)}
            >
              {name.slice(0, 3)}
            </button>
          ))}
        </div>
        <section aria-live="polite">
          <h3 className="selected-day">
            {day === null ? "Loading your day…" : days[day]}
            {today === day && day !== null ? " / Today" : ""}
          </h3>
          {dayClasses.map((c) => (
            <ClassCard item={c} isSample={isSample} key={c.id} />
          ))}
          {day !== null && !dayClasses.length && (
            <div className="empty-state">
              <h3>No matching classes.</h3>
              <p>
                {coach
                  ? "Coach assignments have not been confirmed. Try all coaches, another day, or a different discipline."
                  : "Try another day or adjust your filters. Confirmed class details will be added when available."}
              </p>
            </div>
          )}
        </section>
      </div>
      {!filtered.length && (
        <p className="fine-print">
          No sessions match this combination. Try clearing your filters.
        </p>
      )}
      <section className="events-section">
        <div className="section-title">
          <div>
            <p className="eyebrow">Beyond the weekly practice</p>
            <h2>Upcoming events.</h2>
          </div>
        </div>
        {visibleEvents.length ? (
          <div className="event-grid">
            {visibleEvents.map((e) => (
              <EventCard event={e} key={e.id} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>More to look forward to.</h3>
            <p>
              Seminars, open mats, competitions, and academy events will be
              listed here once confirmed.
            </p>
            <Link
              href="/contact"
              className="text-link"
              style={{ marginTop: 20 }}
            >
              Ask about the academy <ArrowUpRight size={17} />
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
