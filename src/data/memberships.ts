export type PriceOption = {
  id: string;
  name: string;
  price: number;
  interval: "month" | "one time";
  featured?: boolean;
  note?: string;
};

export const membershipPrices: PriceOption[] = [
  {
    id: "founding-20",
    name: "Founding 20 — Adult Unlimited Training",
    price: 119,
    interval: "month",
    featured: true,
    note: "Founding rate · continuous membership required",
  },
  {
    id: "founding-20-youth",
    name: "Founding 20 — Children / Youth",
    price: 79.2,
    interval: "month",
    featured: true,
    note: "20% off the standard $99 rate · continuous membership required",
  },
  {
    id: "adult-unlimited",
    name: "Adult Unlimited Training",
    price: 149,
    interval: "month",
  },
  {
    id: "single-discipline",
    name: "Single Discipline",
    price: 119,
    interval: "month",
    note: "Brazilian Jiu-Jitsu or Muay Thai",
  },
  {
    id: "youth",
    name: "Children / Youth",
    price: 99,
    interval: "month",
  },
  {
    id: "couples",
    name: "Couples Membership",
    price: 269,
    interval: "month",
  },
  {
    id: "family",
    name: "Family Membership",
    price: 349,
    interval: "month",
    note: "Includes 3 members",
  },
  {
    id: "additional-family",
    name: "Additional Family Member",
    price: 69,
    interval: "month",
  },
  {
    id: "service",
    name: "Military / Veteran / First Responder",
    price: 129,
    interval: "month",
  },
  {
    id: "college",
    name: "College Student",
    price: 129,
    interval: "month",
  },
];

export const additionalPrices: PriceOption[] = [
  {
    id: "punch-card",
    name: "Punch Card",
    price: 180,
    interval: "one time",
    note: "10 classes",
  },
  {
    id: "drop-in",
    name: "Drop-In Class",
    price: 25,
    interval: "one time",
  },
  {
    id: "trial",
    name: "First Trial Class",
    price: 0,
    interval: "one time",
  },
  {
    id: "enrollment",
    name: "Enrollment Fee",
    price: 0,
    interval: "one time",
  },
];
