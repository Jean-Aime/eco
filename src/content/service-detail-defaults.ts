import { getService } from "@/content/services";

export type ServicePreparationItem = {
  label: string;
  body: string;
};

export type ServiceBenefit = {
  title: string;
  body: string;
};

export type ServiceFaq = {
  question: string;
  answer: string;
};

const standardBenefits: ServiceBenefit[] = [
  {
    title: "A scope shaped around your requirement",
    body: "The work can be planned around the task, site conditions and priorities you describe.",
  },
  {
    title: "Important constraints surfaced early",
    body: "Timing, access, missing information or specialist input can be considered before an approach is agreed.",
  },
  {
    title: "Clear, documented next steps",
    body: "The review clarifies what is needed next and what must be confirmed before work begins.",
  },
];

const riggingBenefits: ServiceBenefit[] = [
  {
    title: "Planning grounded in the actual load",
    body: "Load details, lifting points and site conditions are considered together before a method is agreed.",
  },
  {
    title: "Dependencies identified earlier",
    body: "Access, ground conditions, exclusion zones and specialist engineering needs can be raised before mobilisation.",
  },
  {
    title: "Clear method and responsibilities",
    body: "Equipment, roles and the proposed method are documented before the operation is scheduled.",
  },
];

const standardFaqs: ServiceFaq[] = [
  {
    question: "What should I include in an enquiry?",
    answer:
      "Describe the requirement, location, timing and any known site or access constraints. Include relevant documents you already have, and flag anything that is still unknown.",
  },
  {
    question: "Does submitting an enquiry confirm a booking?",
    answer:
      "No. An enquiry starts a review and discussion. Scope, timing, availability, costs and any conditions are clarified with you before work is confirmed.",
  },
  {
    question: "What if I do not have every detail yet?",
    answer:
      "Share the information you have and say what is still being confirmed. The team can identify what further details are needed to review the request.",
  },
  {
    question: "Can one request involve more than one service area?",
    answer:
      "Yes. Describe the related requirements together so the team can understand how they fit and direct the enquiry to the appropriate service leads.",
  },
];

const riggingFaqs: ServiceFaq[] = [
  {
    question: "What information is needed to review a lifting operation?",
    answer:
      "Share the load weight and dimensions, centre of gravity and known lifting points, collection and placement locations, site access and ground conditions, and the intended timing. Drawings or load data sheets are useful if available.",
  },
  {
    question: "Can capacity or safety be confirmed before the load and site are reviewed?",
    answer:
      "No. Feasibility, equipment and method depend on the load and actual site conditions. Those details need to be reviewed before an operation can be scoped.",
  },
  {
    question: "Does sending an enquiry schedule the lift?",
    answer:
      "No. The method, responsibilities, equipment and price must be reviewed and agreed in writing, and site conditions confirmed, before scheduling.",
  },
  {
    question: "What if the lift needs specialist engineering input?",
    answer:
      "Any need for a specialist engineering assessment, certified lifting plan or equipment beyond the available scope should be identified during review, before a commitment is made.",
  },
];

export function getServiceDetailDefaults(slug: string) {
  const service = getService(slug);

  return {
    tagline: service?.tagline ?? "",
    imageAlt: service?.image.alt ?? "",
    imageCaption: service?.image.caption ?? "",
    preparation: service?.prepare ?? [],
    benefits: slug === "rigging-lifting" ? riggingBenefits : standardBenefits,
    faqs: slug === "rigging-lifting" ? riggingFaqs : standardFaqs,
    nextStep: "Submit a request using the form on this service page",
    responseTime: "Within two working days, office hours",
    confirmationNote: "Written scope before work begins",
    formNote: service?.formNote ?? "",
  };
}
