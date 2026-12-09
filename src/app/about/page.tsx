import { PageIntro, Button, CTA } from "@/components/ui";
import { metadata as meta } from "@/lib/seo";

export const metadata = meta(
  "Our Why",
  "Campo MMA exists to help people build discipline, confidence, resilience, belonging, and ownership through martial arts.",
  "/about",
);

const why = [
  "We come from different backgrounds, have faced different challenges, and have walked different paths, but we share one fundamental purpose: to help people.",
  "We understand what it means to feel misunderstood, struggle with confidence, lack direction, and search for a sense of belonging. We recognize that frustration, anxiety, anger, and uncertainty can become barriers to personal growth when individuals lack the support, guidance, or constructive outlets they need. We also understand the difference that a strong community, meaningful relationships, and a sense of purpose can make in someone’s life.",
  "Campo MMA was founded on the belief that martial arts is more than a sport or a means of physical fitness. It is a powerful tool for personal transformation, providing individuals with the opportunity to develop discipline, build confidence, strengthen resilience, and take ownership of their lives.",
  "We believe everyone deserves an environment where they feel heard, understood, respected, and supported. A place where asking questions is encouraged, mistakes are opportunities to learn, and effort is valued regardless of experience or ability. No individual should feel overlooked, discouraged, or unwelcome simply because they are at a different stage in their journey.",
  "Whether someone walks through our doors to become a competitive fighter, improve their physical health, manage their frustrations, overcome personal challenges, or find a community where they belong, we want to provide them with the resources, guidance, and encouragement to move forward.",
  "Our success is not measured solely by championships, physical transformations, or technical mastery, but also by the positive impact we have on the lives of those who entrust us with their growth. We want the lessons learned within our gym to extend beyond the mats, empowering individuals to become stronger, more confident, and more capable in every aspect of their lives.",
  "At Campo MMA, Total Dominion is not simply about overcoming an opponent. It is about mastering yourself, overcoming your limitations, and taking ownership of the person you choose to become.",
];

export default function About() {
  return (
    <>
      <PageIntro eyebrow="The reason behind the work" title="Different paths. One purpose.">
        <p>We are not just building fighters. We are building people.</p>
      </PageIntro>
      <div className="wrap page-content">
        <div className="about-statement why-statement">
          <p>Our why</p>
          <h2>
            Martial arts can become a tool for
            <br />
            <span className="muted-heading">personal transformation.</span>
          </h2>
        </div>
        <div className="why-layout">
          <aside className="why-principles" aria-label="Campo MMA principles">
            <p className="eyebrow">What we build</p>
            {["Discipline", "Confidence", "Resilience", "Belonging", "Ownership"].map((item) => (
              <span key={item}>{item}</span>
            ))}
          </aside>
          <article className="why-copy">
            {why.map((paragraph, index) => (
              <p className={index === 0 ? "why-opening" : undefined} key={paragraph}>{paragraph}</p>
            ))}
            <footer className="why-closing">
              <strong>Different paths. One purpose.</strong>
              <span>We are not just building fighters. We are building people.</span>
            </footer>
          </article>
        </div>
        <section className="belief-section">
          <header className="belief-heading">
            <p className="eyebrow">The foundation</p>
            <h2>Our founding pillars.</h2>
          </header>
          <div className="pillar-grid">
            <article><span>01</span><h3>Transformation</h3><p>Turn struggle into strength.</p></article>
            <article><span>02</span><h3>Belonging</h3><p>Create a culture of respect and support.</p></article>
            <article><span>03</span><h3>Purpose</h3><p>Give people direction and opportunity.</p></article>
          </div>
        </section>
        <section className="mission-grid" aria-label="Mission and vision">
          <article>
            <p className="eyebrow">Our mission</p>
            <h2>Empower through the practice.</h2>
            <p>To empower individuals through martial arts, fitness, and community by providing a supportive environment that develops discipline, confidence, resilience, and personal growth.</p>
          </article>
          <article>
            <p className="eyebrow">Our vision</p>
            <h2>Potential without barriers.</h2>
            <p>To become a community where people of all backgrounds and abilities can discover their potential, overcome personal barriers, and take ownership of their lives.</p>
          </article>
        </section>
        <section className="belief-section values-section">
          <header className="belief-heading">
            <p className="eyebrow">How we show up</p>
            <h2>Our core values.</h2>
          </header>
          <div className="values-grid">
            {[
              ["Respect", "Every individual deserves dignity, regardless of skill or experience."],
              ["Growth", "Progress matters more than perfection."],
              ["Discipline", "Develop the strength to overcome challenges inside and outside the gym."],
              ["Community", "Nobody should have to fight their battles alone."],
              ["Integrity", "Lead through actions, accountability, and fairness."],
              ["Empowerment", "Give people the tools to take control of their own lives."],
            ].map(([title, copy]) => <article key={title}><h3>{title}</h3><p>{copy}</p></article>)}
          </div>
        </section>
        <div className="why-actions">
          <Button href="/coaches" secondary>Meet the coaches</Button>
          <Button href="/start">Start your path</Button>
        </div>
      </div>
      <CTA />
    </>
  );
}
