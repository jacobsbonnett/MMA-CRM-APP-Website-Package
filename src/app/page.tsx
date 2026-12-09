import {PublicAnnouncements} from "@/components/public-announcements";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Target,
  Layers,
  Users,
} from "lucide-react";
import {
  Button,
  SectionTitle,
  ProgramCard,
  Founder,
  CTA,
} from "@/components/ui";
import { SafeImage } from "@/components/safe-image";
import { programs } from "@/data/site";
import { SchedulePreview } from "@/components/schedule";
import { ArticleCard } from "@/components/blog";
import { articles } from "@/data/articles";
import { metadata as meta } from "@/lib/seo";
import { getPublicArticles, getPublicSchedule } from "@/lib/public-content";
export const metadata = meta(
  "Campo MMA — Built for the Work",
  "MMA, Brazilian Jiu-Jitsu, Muay Thai, and kickboxing. Explore training, meet Ryder Campo and Alex Johnson, and find your starting point.",
  "/",
);
export default async function Home() {
  const [schedule, journal] = await Promise.all([getPublicSchedule(), getPublicArticles()]);
  return (
    <>
      <PublicAnnouncements/>
      <section className="hero">
        <div className="hero-image">
          <SafeImage
            src="/images/ryder/striking.jpg"
            alt="Ryder Campo exchanging strikes in competition in Thailand"
            fill
            priority
            sizes="(max-width:760px) 100vw, 76vw"
          />
        </div>
        <div className="hero-shade" />
        <div className="hero-content wrap">
          <p className="eyebrow">
            <span className="red-rule" /> CAMPO MMA / UTAH
          </p>
          <h1>
            Built for
            <br />
            the <span className="outline">work.</span>
          </h1>
          <p className="hero-subtitle">
            MMA. Jiu-Jitsu. Muay Thai. Kickboxing.
          </p>
          <p className="hero-description">
            Real coaching. Purposeful training.
            <br />
            From your first session to your next fight.
          </p>
          <div className="button-row">
            <Button />
            <Button href="/schedule" secondary>
              View schedule
            </Button>
          </div>
          <p className="hero-note">
            <span /> Beginners welcome · Competitive training available
          </p>
        </div>
        <div className="hero-bottom wrap">
          <span>LEARN. TEST. IMPROVE.</span>
          <a href="#training">
            Find your discipline <ArrowDownRight size={17} />
          </a>
        </div>
      </section>
      <div className="discipline-strip" aria-hidden>
        <span>MIXED MARTIAL ARTS</span>
        <i>/</i>
        <span>BRAZILIAN JIU-JITSU</span>
        <i>/</i>
        <span>MUAY THAI</span>
        <i>/</i>
        <span>KICKBOXING</span>
      </div>
      <section className="wrap section" id="training">
        <SectionTitle
          eyebrow="01 / The training"
          title={
            <>
              Four disciplines.
              <br />A complete practice.
            </>
          }
        >
          <Link className="text-link" href="/training">
            All training <ArrowUpRight size={18} />
          </Link>
        </SectionTitle>
        <div className="program-grid">
          {programs.map((p, i) => (
            <ProgramCard program={p} index={i} key={p.slug} />
          ))}
        </div>
      </section>
      <section className="difference">
        <span className="background-word" aria-hidden>
          CAMPO
        </span>
        <div className="wrap section">
          <SectionTitle
            eyebrow="02 / The approach"
            title="We are building people."
          />
          <div className="difference-grid">
            {[
              {
                Icon: Target,
                title: "Discipline with purpose",
                copy: "Martial arts gives repeated effort a direction—helping people build habits, resilience, and ownership that extend beyond the mats.",
              },
              {
                Icon: Layers,
                title: "Confidence through challenge",
                copy: "Learn to ask questions, make mistakes, solve problems, and keep moving forward in an environment designed for growth.",
              },
              {
                Icon: Users,
                title: "A place to belong",
                copy: "Different backgrounds and different goals are welcome here. Effort matters more than the stage of the journey you are in.",
              },
            ].map(({ Icon, title, copy }) => (
              <article key={title}>
                <Icon size={26} aria-hidden />
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Founder />
      <section className="schedule-home">
        <div className="wrap section">
          <SectionTitle
            eyebrow="03 / Make time for training"
            title="Your week. Your work."
          >
            <Link className="text-link" href="/schedule">
              Full schedule <ArrowUpRight size={18} />
            </Link>
          </SectionTitle>
          <SchedulePreview classes={schedule.classes} isSample={schedule.isSample} />
        </div>
      </section>
      <CTA />
      <section className="wrap section">
        <SectionTitle
          eyebrow="04 / In your corner"
          title="The training journal."
        >
          <Link className="text-link" href="/blog">
            All articles <ArrowUpRight size={18} />
          </Link>
        </SectionTitle>
        <div className="article-grid">
          {(journal.hasLiveContent ? journal.articles : articles).slice(0, 3).map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      </section>
    </>
  );
}
