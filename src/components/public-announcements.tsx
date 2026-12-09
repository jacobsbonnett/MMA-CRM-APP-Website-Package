import { getAnnouncements } from "@/lib/announcements";
export async function PublicAnnouncements() {
  const rows = await getAnnouncements("website");
  if (!rows.length) return null;
  return (
    <section
      className="wrap academy-announcements"
      aria-label="Academy announcements"
    >
      {rows.map((r) => (
        <article key={r.id}>
          <p className="eyebrow">FROM CAMPO MMA</p>
          <h2>{r.title}</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{r.body}</p>
        </article>
      ))}
    </section>
  );
}
