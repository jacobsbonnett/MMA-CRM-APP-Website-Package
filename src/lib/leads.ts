export const programInterests = [
  "MMA",
  "BJJ",
  "Muay Thai",
  "Kickboxing",
  "Fitness",
  "Competition",
  "Not Sure",
] as const;
export const experienceLevels = [
  "Never trained",
  "Beginner",
  "Intermediate",
  "Advanced",
  "Competitor",
] as const;
export const contactMethods = ["Email", "Phone", "Text"] as const;
export type Lead = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  programInterest: string;
  experienceLevel: string;
  preferredContactMethod: string;
  message: string;
  website: string;
  consent: boolean;
};
export type LeadErrors = Partial<Record<keyof Lead, string>>;
export function validateLead(input: unknown): {
  data: Lead;
  errors: LeadErrors;
} {
  const raw = (input && typeof input === "object" ? input : {}) as Record<
    string,
    unknown
  >;
  const keys = [
    "firstName",
    "lastName",
    "email",
    "phone",
    "programInterest",
    "experienceLevel",
    "preferredContactMethod",
    "message",
    "website",
  ] as const;
  const data = {
    ...Object.fromEntries(
      keys.map((k) => [k, typeof raw[k] === "string" ? raw[k].trim() : ""]),
    ),
    consent: raw.consent === true || raw.consent === "on",
  } as Lead;
  data.preferredContactMethod ||= "Email";
  const errors: LeadErrors = {};
  if (!data.firstName || data.firstName.length > 80)
    errors.firstName = "Enter your first name (80 characters or fewer).";
  if (!data.lastName || data.lastName.length > 80)
    errors.lastName = "Enter your last name (80 characters or fewer).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.email.length > 254)
    errors.email = "Enter a valid email address.";
  if (
    data.phone &&
    (!/^[+()\d\s.\-]+$/.test(data.phone) ||
      data.phone.replace(/\D/g, "").length < 7 ||
      data.phone.length > 30)
  )
    errors.phone = "Enter a valid phone number.";
  if (
    !programInterests.includes(
      data.programInterest as (typeof programInterests)[number],
    )
  )
    errors.programInterest = "Choose a training interest.";
  if (
    !experienceLevels.includes(
      data.experienceLevel as (typeof experienceLevels)[number],
    )
  )
    errors.experienceLevel = "Choose your experience level.";
  if (
    !contactMethods.includes(
      data.preferredContactMethod as (typeof contactMethods)[number],
    )
  )
    errors.preferredContactMethod = "Choose a contact method.";
  if (["Phone", "Text"].includes(data.preferredContactMethod) && !data.phone)
    errors.phone = "Add a number for phone or text contact.";
  if (data.message.length > 3000)
    errors.message = "Use 3,000 characters or fewer.";
  if (!data.consent)
    errors.consent =
      "Please agree to be contacted about your training inquiry.";
  return { data, errors };
}
