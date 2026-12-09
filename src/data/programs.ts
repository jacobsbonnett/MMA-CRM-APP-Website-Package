export type Program = {
  slug: string;
  name: string;
  short: string;
  eyebrow: string;
  summary: string;
  overview: string;
  skills: string[];
  audience: string;
  image?: string;
  imageAlt?: string;
};
export const programs: Program[] = [
  {
    slug: "mma",
    name: "Mixed Martial Arts",
    short: "MMA",
    eyebrow: "Bring it all together",
    summary:
      "Striking. Grappling. The transitions between. Develop a complete, connected game.",
    overview:
      "Learn to connect striking and grappling through practical, technically focused training. MMA develops the ability to make deliberate decisions as distance, position, and pressure change.",
    skills: [
      "Striking and defense",
      "Takedowns and transitions",
      "Positional control",
      "Submissions and submission defense",
      "Decision making under pressure",
    ],
    audience:
      "Beginners, developing martial artists, and competitors. You do not need ambitions of fighting professionally to train MMA.",
    image: "/images/training/mma-standin.png",
    imageAlt:
      "Two adult athletes drilling an MMA clinch and takedown transition",
  },
  {
    slug: "bjj",
    name: "Brazilian Jiu-Jitsu",
    short: "BJJ",
    eyebrow: "Find the technical answer",
    summary:
      "Position before submission. Learn to solve problems with technique and composure.",
    overview:
      "Brazilian Jiu-Jitsu is a complete grappling art built around position, leverage, and technical problem solving. Develop your ability to escape, control, and submit through progressive instruction and live grappling.",
    skills: [
      "Positional control",
      "Escapes and sweeps",
      "Submissions",
      "Submission defense",
      "Live grappling and technical problem solving",
    ],
    audience:
      "First-time students and experienced practitioners interested in recreational training or competition.",
    image: "/images/training/bjj-standin.png",
    imageAlt:
      "Two adult Brazilian Jiu-Jitsu athletes drilling an open-guard pass",
  },
  {
    slug: "muay-thai",
    name: "Muay Thai",
    short: "MUAY THAI",
    eyebrow: "The art of eight limbs",
    summary:
      "Punches, kicks, knees, and elbows. Build a composed, versatile striking game.",
    overview:
      "Explore Muay Thai as its own martial art. Develop movement, combinations, defense, and clinch concepts through technical practice, conditioning, and controlled partner training.",
    skills: [
      "Punches and kicks",
      "Knees and elbows",
      "Movement and defense",
      "Clinch concepts",
      "Combinations and conditioning",
    ],
    audience:
      "Beginners learning their first combinations, returning martial artists, and students developing their striking.",
    image: "/images/training/muay-thai-standin.png",
    imageAlt:
      "An adult Muay Thai athlete practicing a round kick with a pad holder",
  },
  {
    slug: "kickboxing",
    name: "Kickboxing",
    short: "KICKBOXING",
    eyebrow: "Move with intention",
    summary: "Footwork, distance, and combinations. Make every movement count.",
    overview:
      "Build practical striking around punching combinations, kicks, and the footwork that connects them. Learn to manage distance, defend, and develop combinations with purpose.",
    skills: [
      "Punching combinations",
      "Kicks and combination development",
      "Footwork",
      "Defense and distance management",
      "Conditioning and practical striking",
    ],
    audience:
      "Students looking for technical striking instruction, physical training, and consistent skill development.",
    image: "/images/training/kickboxing-standin.png",
    imageAlt:
      "An adult kickboxing athlete practicing a punch and low-kick combination with a coach",
  },
];
