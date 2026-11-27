import type { EnquiryField } from "@/content/services";

/**
 * Enquiry schemas for journeys outside the eight service areas.
 * Proposed fields — all remain subject to owner approval.
 */

export const generalFields: EnquiryField[] = [
  {
    name: "supportTopic",
    label: "What do you need help with?",
    type: "select",
    required: true,
    options: [
      "Account or sign-in help",
      "Help with a request",
      "Website or technical issue",
      "Accessibility support",
      "Feedback",
      "Other platform support",
    ],
  },
  {
    name: "requirement",
    label: "Tell us what happened or what you need",
    type: "textarea",
    required: true,
    full: true,
    placeholder:
      "Include the page or feature involved and what you were trying to do. Please do not include passwords or payment details.",
  },
  {
    name: "requestReference",
    label: "Request reference, if applicable",
    type: "text",
    placeholder: "For example: EH-2026-0001",
  },
];

export const legacyGeneralFields: EnquiryField[] = [
  {
    name: "serviceArea",
    label: "Service area",
    type: "select",
    required: true,
    options: [
      "Environmental Health & Safety Consultancy",
      "Transport & Logistics",
      "PPE Supply",
      "Rigging & Lifting",
      "Professional Safety Training",
      "Environmental Management",
      "Telecommunications Field Support",
      "Waste Management",
      "Car rental",
      "Corporate training",
      "Not sure — please route my enquiry",
    ],
  },
  {
    name: "requirement",
    label: "What do you need?",
    type: "textarea",
    required: true,
    full: true,
  },
  { name: "location", label: "Site or delivery location", type: "text" },
  { name: "timing", label: "Deadline or expected timing", type: "text" },
];

export const serviceRequestFields: EnquiryField[] = [
  { name: "serviceArea", label: "Service area", type: "text", required: true },
  {
    name: "requirement",
    label: "What do you need?",
    type: "textarea",
    required: true,
    full: true,
    placeholder: "Describe the requirement, location and expected outcome.",
  },
  { name: "location", label: "Site or service location", type: "text" },
  {
    name: "timing",
    label: "Preferred timing or deadline",
    type: "text",
  },
];

const rentalTimeOptions = Array.from({ length: 14 }, (_, index) =>
  `${String(index + 7).padStart(2, "0")}:00`,
);

export const rentalFields: EnquiryField[] = [
  {
    name: "vehicleCategory",
    label: "Vehicle type required",
    type: "text",
    required: true,
  },
  { name: "vehicle", label: "Vehicle of interest", type: "text" },
  {
    name: "driver",
    label: "Driver requirement",
    type: "select",
    required: true,
    options: ["With driver", "Self-drive", "Either"],
  },
  { name: "pickupLocation", label: "Pickup location", type: "text", required: true },
  {
    name: "usage",
    label: "Destination or intended usage",
    type: "text",
    required: true,
    placeholder: "For example: field visits between Kigali and Musanze",
  },
  { name: "pickupDate", label: "Pickup date", type: "date", required: true },
  {
    name: "pickupTime",
    label: "Pickup time",
    type: "select",
    options: rentalTimeOptions,
  },
  { name: "returnDate", label: "Return date", type: "date", required: true },
  {
    name: "returnTime",
    label: "Return time",
    type: "select",
    options: rentalTimeOptions,
  },
  {
    name: "passengers",
    label: "Number of passengers",
    type: "number",
    required: true,
  },
  {
    name: "requests",
    label: "Additional requests",
    type: "textarea",
    full: true,
    placeholder:
      "Luggage, equipment, child seats, cross-border travel, long-term hire, invoicing requirements.",
  },
];

export const corporateTrainingFields: EnquiryField[] = [
  {
    name: "participants",
    label: "Number of employees",
    type: "number",
    required: true,
  },
  {
    name: "delivery",
    label: "Preferred delivery",
    type: "select",
    required: true,
    options: ["Onsite at our premises", "At EcoHealth training room", "Online", "Blended", "Not yet decided"],
  },
  { name: "preferredDates", label: "Preferred dates", type: "text", required: true },
  { name: "location", label: "Training location", type: "text", required: true },
  {
    name: "requirements",
    label: "Training requirements",
    type: "textarea",
    required: true,
    full: true,
    placeholder:
      "Which roles need training, what they must be able to do afterwards, and any certificate requirement.",
  },
  {
    name: "additional",
    label: "Additional requirements",
    type: "textarea",
    full: true,
    placeholder: "Shift patterns, language, site access, equipment, invoicing.",
  },
];

export const courseTrainingFields: EnquiryField[] = [
  { name: "courseName", label: "Course", type: "text", required: true },
  { name: "participants", label: "Number of learners", type: "number", required: true },
  { name: "preferredDates", label: "Preferred date or timing", type: "text", required: true },
  {
    name: "delivery",
    label: "Preferred delivery",
    type: "select",
    required: true,
    options: ["Classroom", "Onsite", "Online", "Blended", "Not yet decided"],
  },
  {
    name: "requirements",
    label: "Additional information",
    type: "textarea",
    full: true,
    placeholder: "Learner roles, location, accessibility needs or questions about the course.",
  },
];

export const formSchemas: Record<string, EnquiryField[]> = {
  general: generalFields,
  "car-rental": rentalFields,
  "corporate-training": corporateTrainingFields,
  "training-enquiry": courseTrainingFields,
};
