import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Camera, Users, Video } from "lucide-react";
import { business, navigation, siteOrigin } from "@/config/business";
import { programs, type Program } from "@/data/site";
import { fighterRecord, coaches, type Coach } from "@/data/coaches";
import { SafeImage } from "@/components/safe-image";
export function Button({
  href = "/start",
  children = "Start training",
  secondary = false,
}: {
  href?: string;
  children?: React.ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link className={`button ${secondary ? "secondary" : ""}`} href={href}>
      {children}
      <ArrowUpRight size={18} aria-hidden />
    </Link>
  );
}
export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="page-intro wrap">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {children && <div className="intro-copy">{children}</div>}
    </section>
  );
}
export function SectionTitle({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-title">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}
export function ProgramCard({
  program,
  index,
}: {
  program: Program;
  index: number;
}) {
  return (
    <Link href={`/training/${program.slug}`} className="program-card">
      <div className="program-top">
        <span>0{index + 1}</span>
        <ArrowUpRight aria-hidden size={24} />
      </div>
      {program.image ? (
        <div className="program-visual">
          <SafeImage
            src={program.image}
            alt={program.imageAlt || `${program.name} training`}
            fill
            sizes="(max-width: 700px) 46vw, (max-width: 1000px) 40vw, 22vw"
          />
          <span aria-hidden>{program.short}</span>
        </div>
      ) : (
        <div className="program-glyph" aria-hidden>
          {["MMA", "BJJ", "MT", "KB"][index]}
        </div>
      )}
      <h3>{program.name}</h3>
      <p>{program.summary}</p>
      <span className="card-link">
        Explore training <ArrowRight size={16} aria-hidden />
      </span>
    </Link>
  );
}
export function Stats() {
  return (
    <dl className="stats">
      <div>
        <dd>
          {fighterRecord.wins}–{fighterRecord.losses}
        </dd>
        <dt>Professional MMA</dt>
      </div>
      <div>
        <dd>Brown belt</dd>
        <dt>Brazilian Jiu-Jitsu</dt>
      </div>
      <div>
        <dd>{fighterRecord.debutTime}</dd>
        <dt>Pro debut · R1 armbar</dt>
      </div>
    </dl>
  );
}
export function CoachCard({ coach }: { coach: Coach }) {
  return (
    <article className="coach-card" id={coach.id}>
      <div className={`coach-photo ${!coach.photo ? "placeholder-photo" : ""}`}>
        {coach.photo ? (
          <SafeImage
            src={coach.photo}
            alt={`${coach.name}, Campo MMA coach`}
            width={249}
            height={400}
            sizes="(max-width:700px) 85vw, 450px"
            loading="eager"
          />
        ) : (
          <>
            <span aria-hidden className="coach-initials">
              AJ
            </span>
            <span className="photo-caption">PHOTO TO COME</span>
          </>
        )}
      </div>
      <div className="coach-copy">
        <p className="eyebrow">{coach.role}</p>
        <h2>{coach.name}</h2>
        {coach.bio ? (
          <p>{coach.bio}</p>
        ) : (
          <p>
            Alex is part of the Campo MMA coaching team. A full profile and
            training specialties will be added here.
          </p>
        )}
        {coach.disciplines.length > 0 && (
          <p className="coach-disciplines">{coach.disciplines.join(" / ")}</p>
        )}
        {coach.credentials.length > 0 && (
          <ul>
            {coach.credentials.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        )}
        {coach.competitionBackground && (
          <details className="faq">
            <summary>Competition background</summary>
            <p>{coach.competitionBackground}</p>
            {coach.competitionResults?.length ? (
              <div className="coach-results">
                <h3>Earned medals</h3>
                {coach.competitionResults.map((result) => (
                  <article
                    key={`${result.competition}-${result.division}`}
                    className={`place-${result.place}`}
                  >
                    <span>
                      {result.place === 1
                        ? "Gold"
                        : result.place === 2
                          ? "Silver"
                          : "Bronze"}
                    </span>
                    <div>
                      <a
                        href={result.competitionUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <strong>{result.competition}</strong>
                        <ArrowUpRight size={14} aria-hidden />
                      </a>
                      <p>{result.division}</p>
                      <a href={result.teamUrl} target="_blank" rel="noreferrer">
                        {result.team}
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
            <p className="fine-print">
              Competition information supplied by Campo MMA.
            </p>
          </details>
        )}
        {coach.recordUrl && (
          <a
            className="text-link"
            href={coach.recordUrl}
            target="_blank"
            rel="noreferrer"
          >
            View fight record <ArrowUpRight size={16} />
          </a>
        )}
        {coach.instagram && (
          <a className="text-link" href={coach.instagram}>
            Instagram <ArrowUpRight size={16} />
          </a>
        )}
      </div>
    </article>
  );
}
export function Founder({ full = false }: { full?: boolean }) {
  const coach = coaches[0];
  return (
    <section className="featured-coach wrap section">
      <div className="founder-photo">
        <SafeImage
          src={coach.photo!}
          alt="Ryder Campo celebrating after an MMA fight"
          width={249}
          height={400}
          sizes="(max-width:700px) 80vw, 420px"
        />
        <span className="photo-caption">RYDER CAMPO / UTAH</span>
      </div>
      <div>
        <p className="eyebrow">Experience in your corner</p>
        <h2>
          A fighter.
          <br />A coach.
          <br />
          <span className="muted-heading">Your next level.</span>
        </h2>
        <h3>Ryder Campo</h3>
        <p>{coach.bio}</p>
        {full && <p>{coach.competitionBackground}</p>}
        <Stats />
        <p className="fine-print">
          Record reflects the supplied August 2024 professional debut.
        </p>
        <Button href="/coaches" secondary>
          Meet the coaches
        </Button>
      </div>
    </section>
  );
}
export function CTA() {
  return (
    <section className="closing-cta">
      <div className="wrap">
        <div>
          <p className="eyebrow">Start where you are</p>
          <h2>
            Your first round
            <br />
            starts here<span className="red">.</span>
          </h2>
        </div>
        <div>
          <p>
            First-time student. Experienced athlete.
            <br />
            There’s always a next step.
          </p>
          <div className="button-row">
            <Button />
            <Button href="/memberships" secondary>
              View memberships
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Footer() {
  const socials = [
    { url: business.instagram, label: "Instagram", Icon: Camera },
    { url: business.facebook, label: "Facebook", Icon: Users },
    { url: business.youtube, label: "YouTube", Icon: Video },
  ].filter((s) => s.url);
  return (
    <footer>
      <div className="wrap footer-grid">
        <div className="footer-brand">
          {business.logo && (
            <Image
              src={business.logo}
              alt="Campo MMA supplied scorpion badge"
              width={150}
              height={140}
            />
          )}
          <p>Discipline. Ownership. Progress.</p>
          <div className="socials">
            {socials.map(({ url, label, Icon }) => (
              <a href={url} key={label} aria-label={label}>
                <Icon size={22} />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h2>Train</h2>
          {programs.map((p) => (
            <Link key={p.slug} href={`/training/${p.slug}`}>
              {p.name}
            </Link>
          ))}
        </div>
        <div>
          <h2>Explore</h2>
          {navigation
            .filter(([label]) => !["Home", "Training"].includes(label))
            .map(([label, url]) => (
              <Link key={url} href={url}>
                {label}
              </Link>
            ))}
        </div>
        <div>
          <h2>Get started</h2>
          <Link href="/start">Start training ↗</Link>
          <Link href="/contact">Contact ↗</Link>
          {business.phone && (
            <a href={`tel:${business.phone}`}>{business.phone}</a>
          )}
          {business.email && (
            <a href={`mailto:${business.email}`}>{business.email}</a>
          )}
          {business.address ? (
            <p>
              {business.address}
              <br />
              {business.city}, {business.state} {business.postalCode}
            </p>
          ) : (
            <p>
              Utah.
              <br />
              Location details coming soon.
            </p>
          )}
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} Campo MMA</span>
        <div>
          <Link href="/legal/privacy">Privacy</Link>
          <Link href="/legal/terms">Terms</Link>
          <Link href="/accessibility">Accessibility</Link>
        </div>
        <span>BUILT FOR THE WORK.</span>
      </div>
    </footer>
  );
}
export function Breadcrumbs({
  items,
}: {
  items: { label: string; href: string }[];
}) {
  return (
    <>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        {items.map((item, i) => (
          <span key={item.href}>
            <span aria-hidden>/</span>
            {i === items.length - 1 ? (
              <span aria-current="page">{item.label}</span>
            ) : (
              <Link href={item.href}>{item.label}</Link>
            )}
          </span>
        ))}
      </nav>
      {siteOrigin && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [{ label: "Home", href: "/" }, ...items].map(
              (item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: item.label,
                item: `${siteOrigin}${item.href}`,
              }),
            ),
          }}
        />
      )}
    </>
  );
}
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
