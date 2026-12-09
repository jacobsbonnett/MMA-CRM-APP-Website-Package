export const categories = [
  "Training",
  "MMA",
  "BJJ",
  "Muay Thai",
  "Fight Team",
  "Events",
  "Mindset",
  "News",
] as const;
export type Article = {
  slug: string;
  title: string;
  author: string;
  publishedAt: string | null;
  updatedAt: string | null;
  heroImage: string | null;
  heroImageAlt?: string;
  category: (typeof categories)[number];
  tags: string[];
  excerpt: string;
  readingMinutes: number;
  artLabel: string;
  content: { id: string; heading: string; body: string }[];
  seoTitle: string;
  seoDescription: string;
  ogImage: string | null;
  status: "demo" | "draft" | "published";
};
export const articles: Article[] = [
  {
    slug: "your-first-mma-class",
    title: "What to expect from your first MMA class",
    author: "Campo MMA editorial demo",
    publishedAt: null,
    updatedAt: null,
    heroImage: null,
    category: "Training",
    tags: ["Beginners", "MMA"],
    excerpt:
      "A practical introduction to the first steps, the questions to ask, and the value of learning the fundamentals.",
    readingMinutes: 3,
    artLabel: "FIRST / ROUND",
    seoTitle: "What to Expect From Your First MMA Class",
    seoDescription:
      "A starter article about beginning MMA training, asking questions, and learning progressively.",
    ogImage: null,
    status: "demo",
    content: [
      {
        id: "start-with-questions",
        heading: "Start with questions",
        body: "Your first class starts before you step on the mat. Ask the academy about the class format, equipment, and arrival time. Each gym runs sessions differently, so confirm the details rather than assuming that a schedule or equipment list from somewhere else applies.",
      },
      {
        id: "learn-the-basics",
        heading: "Give the basics your attention",
        body: "MMA connects striking and grappling. As a beginner, your job is to become familiar with the movements and the language of training. You are not expected to put a complete game together on day one. Ask for clarification when something does not make sense.",
      },
      {
        id: "work-with-partners",
        heading: "Work with your training partner",
        body: "Partner practice is a shared learning environment. Pay attention to the coach’s instructions, communicate clearly, and respect the purpose of the drill. Understanding what you are practicing is more useful than rushing to do it at full speed.",
      },
      {
        id: "next-session",
        heading: "Leave with a next step",
        body: "After class, think about one thing you learned and one question you want to ask next time. Consistency gives the fundamentals time to become familiar. At Campo MMA, confirmed class formats and first-visit guidance will be shared when the academy’s program details are ready.",
      },
    ],
  },
  {
    slug: "mma-vs-muay-thai",
    title: "MMA vs. Muay Thai: what’s the difference?",
    author: "Campo MMA editorial demo",
    publishedAt: null,
    updatedAt: null,
    heroImage: null,
    category: "MMA",
    tags: ["Muay Thai", "Training"],
    excerpt:
      "Two different practices. Understand what each develops and how their skills can connect.",
    readingMinutes: 3,
    artLabel: "MMA / MUAY THAI",
    seoTitle: "MMA vs. Muay Thai",
    seoDescription:
      "An introductory comparison of integrated MMA training and the striking art of Muay Thai.",
    ogImage: null,
    status: "demo",
    content: [
      {
        id: "muay-thai",
        heading: "Muay Thai has its own language",
        body: "Muay Thai is a striking martial art involving punches, kicks, knees, elbows, and clinch work. Training develops movement, defense, combinations, and the ability to manage distance. It is a distinct art, not simply another name for kickboxing.",
      },
      {
        id: "mma",
        heading: "MMA connects different ranges",
        body: "Mixed martial arts integrates striking, takedowns, grappling, and submissions. A position that makes sense in a striking exchange can change when a takedown becomes possible. Learning the transitions is part of developing a connected MMA game.",
      },
      {
        id: "choose",
        heading: "Choose a starting point",
        body: "If you want to focus on striking, Muay Thai may be an interesting place to begin. If you want to explore how striking and grappling fit together, look at MMA. You can ask about both without committing to competition or deciding your entire training path in advance.",
      },
    ],
  },
  {
    slug: "bjj-in-mma",
    title: "How Brazilian Jiu-Jitsu fits into MMA",
    author: "Campo MMA editorial demo",
    publishedAt: null,
    updatedAt: null,
    heroImage: null,
    category: "BJJ",
    tags: ["Grappling", "MMA"],
    excerpt:
      "Position, escapes, and submissions are part of a broader conversation about control.",
    readingMinutes: 3,
    artLabel: "POSITION / CONTROL",
    seoTitle: "How Brazilian Jiu-Jitsu Fits Into MMA",
    seoDescription:
      "An introductory look at positional control, escapes, and submissions in MMA.",
    ogImage: null,
    status: "demo",
    content: [
      {
        id: "position",
        heading: "Position changes the options",
        body: "Brazilian Jiu-Jitsu develops an understanding of position and leverage. Learning where your weight is, how you control space, and what your opponent can do next gives structure to grappling exchanges.",
      },
      {
        id: "escapes",
        heading: "Escapes matter as much as attacks",
        body: "Being able to recognize a difficult position and work toward an escape is a fundamental skill. Grappling is not only a search for submissions. It also involves protecting yourself, recovering position, and understanding the sequence of a movement.",
      },
      {
        id: "integration",
        heading: "The MMA context is different",
        body: "MMA introduces striking and transitions to and from standing. Grappling decisions have to account for those additional possibilities. Training BJJ and training MMA can complement each other while remaining distinct practices.",
      },
      {
        id: "beginners",
        heading: "Begin with the fundamentals",
        body: "You do not need to arrive with a finished understanding of either art. Start by learning positions, asking questions, and practicing deliberately. Campo MMA’s specific class formats and equipment guidance will be confirmed before attendance.",
      },
    ],
  },
];
export const publishedArticles = articles.filter(
  (a) => a.status === "published" && a.publishedAt,
);
export const visibleArticles = articles.filter(
  (a) => a.status === "demo" || (a.status === "published" && a.publishedAt),
);
