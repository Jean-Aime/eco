/**
 * Company settings.
 *
 * IMPORTANT: fields marked `verified: false` are placeholders. They must be
 * confirmed by the owner of EcoHealth & Transport Solutions Ltd before the site
 * is published. Nothing in this file may be replaced with assumptions.
 */

export const company = {
  legalName: "EcoHealth & Transport Solutions Ltd",
  shortName: "EcoHealth",
  descriptor: "Environmental, health, safety & transport",
  country: "Rwanda",
  city: "Kigali",
  district: "Kicukiro",
  /** Street address, plot number and post office box still to be confirmed. */
  addressLine: "Kicukiro, Kigali, Rwanda",
  addressVerified: false,
  phone: "+250 000 000 000",
  phoneVerified: false,
  email: "info@ecohealth.rw",
  emailVerified: false,
  hours: "Monday to Friday, 08:00 – 17:00 (CAT)",
  hoursVerified: false,
  registration: "Company registration number to be confirmed",
  registrationVerified: false,
} as const;

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services", children: true },
  { label: "Projects & Experience", href: "/projects" },
  { label: "Training", href: "/training" },
  { label: "Car Rental", href: "/car-rental" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
] as const;

export const enquiryPromise = [
  {
    label: "You describe the requirement",
    body: "A short form with the details we need to understand the job — not a generic contact box.",
  },
  {
    label: "We review it internally",
    body: "Enquiries are reviewed by the person responsible for that service area before anyone contacts you.",
  },
  {
    label: "We come back with a position",
    body: "Scope, feasibility and — where relevant — a written quotation. Nothing is confirmed until you accept it in writing.",
  },
  {
    label: "Work is agreed, then delivered",
    body: "Confirmed engagements are documented before any work, delivery or transport begins.",
  },
] as const;
