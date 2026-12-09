export const business: {
  name: string;
  description: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  hours: string;
  mapsUrl: string;
  instagram: string;
  facebook: string;
  youtube: string;
  logo: string;
  logoIsSheet: boolean;
  established: string | null;
  socialLinks: { label: string; url: string }[];
} = {
  name: "Campo MMA",
  description:
    "MMA, Brazilian Jiu-Jitsu, Muay Thai, and kickboxing. Purposeful training for beginners and competitors in Utah.",
  tagline: "Built for the work.",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "UT",
  postalCode: "",
  hours: "",
  mapsUrl: "",
  instagram: "",
  facebook: "",
  youtube: "",
  // Set to the supplied logo asset. A blank value uses plain text, not a replacement logo.
  logo: "/brand/campo-badge.png",
  logoIsSheet: false,
  established: null,
  socialLinks: [],
};
export const siteOrigin =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || null;
export const navigation = [
  ["Home", "/"],
  ["Training", "/training"],
  ["Coaches", "/coaches"],
  ["Memberships", "/memberships"],
  ["Schedule", "/schedule"],
  ["About", "/about"],
  ["Blog", "/blog"],
] as const;
