/**
 * Service areas.
 *
 * All copy here is professional draft content written from the service areas
 * supplied by the company. No certifications, accreditations, prices, client
 * names, project counts or delivery guarantees are stated, because none have
 * been verified. Enquiry fields are proposals and remain subject to owner
 * approval — see PLAN.md.
 */

export type FieldType =
  | "text"
  | "email"
  | "tel"
  | "textarea"
  | "select"
  | "date"
  | "number";

export type EnquiryField = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  hint?: string;
  placeholder?: string;
  full?: boolean;
};

export type Service = {
  slug: string;
  code: string;
  name: string;
  navLabel: string;
  /** One line, used in index rows and navigation. */
  short: string;
  tagline: string;
  summary: string;
  image: { src: string; alt: string; caption: string };
  covers: string[];
  audience: string[];
  prepare: { label: string; body: string }[];
  process: { label: string; body: string }[];
  fields: EnquiryField[];
  formNote: string;
};

export const services: Service[] = [
  {
    slug: "ehs-consultancy",
    code: "01",
    name: "Environmental Health & Safety Consultancy",
    navLabel: "EHS Consultancy",
    short:
      "Advisory support that turns safety obligations into procedures your supervisors can run.",
    tagline: "Safety systems built around how your site actually works.",
    summary:
      "Advisory support for organisations that need to understand their environmental, health and safety obligations and turn them into workable procedures, records and day-to-day site practice.",
    image: {
      src: "/media/hero-yard.jpg",
      alt: "A logistics yard at first light with a loaded truck and safety cones in place.",
      caption: "Placeholder photography — to be replaced with EcoHealth site imagery.",
    },
    covers: [
      "Our consultancy work starts with the operation as it is today: the tasks people perform, the equipment in use, the layout of the site and the records that already exist. From there we help build a health and safety system a supervisor can actually use, rather than a document set that stays in a drawer.",
      "Engagements are scoped around the requirement you describe. Typical starting points include a review of current arrangements, development of risk assessments and safe work procedures, advice on how incidents are recorded and investigated, and support in preparing for a client audit or a regulator inspection.",
      "Scope, deliverables and the basis of any fee are agreed in writing before work begins. Where a request falls outside our competence we will say so at enquiry stage rather than take the work on.",
    ],
    audience: [
      "Organisations preparing for a client audit or a regulatory inspection",
      "Sites operating without formal health and safety documentation",
      "Contractors who need risk assessments and method statements for a tender",
      "Operations expanding into new premises, plant or processes",
      "Managers who need an independent view of an existing system",
    ],
    prepare: [
      {
        label: "The nature of the requirement",
        body: "Whether you need a review, documentation, an incident review, or general advice. A sentence is enough to start.",
      },
      {
        label: "Your industry and activities",
        body: "What the organisation does and the main activities carried out on site, including any high-risk tasks.",
      },
      {
        label: "Location and exposure",
        body: "Where the site is, and roughly how many people are affected by the arrangements.",
      },
      {
        label: "Any deadline",
        body: "A tender submission, inspection date or board deadline tells us how the engagement has to be shaped.",
      },
      {
        label: "Existing documentation",
        body: "If a system exists already, say so. Reviewing what you have is usually faster than starting again.",
      },
    ],
    process: [
      {
        label: "Enquiry received",
        body: "Your submission is logged with a reference and read by the consultancy lead.",
      },
      {
        label: "Clarifying conversation",
        body: "We contact you to confirm the scope, the site and what access we will need.",
      },
      {
        label: "Written scope and fee",
        body: "You receive a defined scope with deliverables, timing and the basis of the fee.",
      },
      {
        label: "Work begins on acceptance",
        body: "Nothing starts until you accept the scope in writing.",
      },
    ],
    fields: [
      { name: "organisation", label: "Organisation", type: "text", required: true },
      { name: "industry", label: "Industry / sector", type: "text", required: true },
      {
        name: "requirement",
        label: "Nature of the requirement",
        type: "textarea",
        required: true,
        full: true,
        placeholder:
          "For example: we need risk assessments and safe work procedures for a new warehouse operation.",
      },
      { name: "location", label: "Site location", type: "text", required: true },
      {
        name: "arrangement",
        label: "Preferred consultation arrangement",
        type: "select",
        required: true,
        options: [
          "Site visit",
          "Remote review of documents",
          "Initial discussion only",
          "Not yet decided",
        ],
      },
      {
        name: "timeline",
        label: "Deadline or preferred timing",
        type: "text",
        placeholder: "For example: tender closes 14 March",
      },
    ],
    formNote:
      "Advisory engagements are confirmed in writing after a scoping conversation. A submission here is an enquiry, not an accepted appointment.",
  },
  {
    slug: "transport-logistics",
    code: "02",
    name: "Transport & Logistics",
    navLabel: "Transport & Logistics",
    short:
      "Coordinated movement of cargo and personnel, planned around site access and handling constraints.",
    tagline: "Coordinated movement of people, goods and equipment.",
    summary:
      "Transport for cargo and personnel, planned from collection point to destination and coordinated around the handling and access constraints of the site.",
    image: {
      src: "/media/fleet.jpg",
      alt: "A row of clean white passenger vehicles parked on paved ground at early morning.",
      caption: "Placeholder photography — to be replaced with EcoHealth fleet imagery.",
    },
    covers: [
      "We arrange the movement of goods and people for projects, institutions and businesses. Because we also work in industrial and construction settings, we plan around the details that usually decide whether a movement succeeds: load dimensions, loading and offloading equipment, site access, delivery windows and the condition of the final approach.",
      "Tell us what is moving, from where, to where and when. We will confirm what can be arranged, the vehicle configuration proposed, and any conditions that apply to the movement.",
      "Where we do not operate a suitable vehicle ourselves, we will say so plainly and, where possible, propose an alternative arrangement. We do not represent a movement as confirmed until it has been agreed with you in writing.",
    ],
    audience: [
      "Businesses moving equipment or materials between sites",
      "Project teams requiring personnel transport for a defined period",
      "Organisations with scheduled or recurring movements",
      "Operations needing awkward or heavy items moved with lifting support",
    ],
    prepare: [
      {
        label: "What is moving",
        body: "Cargo type, approximate weight and dimensions — or the number of passengers.",
      },
      {
        label: "Collection and delivery points",
        body: "Specific addresses, and anything that affects access at either end.",
      },
      {
        label: "Timing",
        body: "A date, a window, or the period over which the movement is needed.",
      },
      {
        label: "Handling requirements",
        body: "Whether loading or offloading equipment is needed at either end, and who provides it.",
      },
      {
        label: "Any constraints",
        body: "Permits, route restrictions, security requirements or site induction rules.",
      },
    ],
    process: [
      {
        label: "Enquiry received",
        body: "Your requirement is logged with the movement details you supplied.",
      },
      {
        label: "Feasibility review",
        body: "We check the route, vehicle suitability and any access constraints.",
      },
      {
        label: "Written confirmation and price",
        body: "You receive the proposed arrangement, conditions and price in writing.",
      },
      {
        label: "Movement scheduled",
        body: "The movement is booked only once you confirm acceptance.",
      },
    ],
    fields: [
      {
        name: "serviceType",
        label: "Transport requirement",
        type: "select",
        required: true,
        options: ["Cargo", "Personnel", "Both", "Not yet decided"],
      },
      {
        name: "cargoDetail",
        label: "What is moving",
        type: "textarea",
        required: true,
        full: true,
        placeholder:
          "Cargo type, approximate weight and dimensions — or number of passengers and luggage.",
      },
      { name: "pickup", label: "Pickup location", type: "text", required: true },
      { name: "destination", label: "Destination", type: "text", required: true },
      {
        name: "timing",
        label: "Date or expected period",
        type: "text",
        required: true,
        placeholder: "For example: 12–14 March, or week commencing 2 April",
      },
      {
        name: "handling",
        label: "Loading / offloading requirements",
        type: "text",
        placeholder: "For example: forklift available at collection, none at delivery",
      },
      {
        name: "notes",
        label: "Additional information",
        type: "textarea",
        full: true,
      },
    ],
    formNote:
      "Transport is confirmed only after feasibility, vehicle suitability and price have been agreed in writing.",
  },
  {
    slug: "ppe-supply",
    code: "03",
    name: "PPE Supply",
    navLabel: "PPE Supply",
    short:
      "Protective equipment procured against a written specification, quantity and delivery point.",
    tagline: "Equipment specified for the task, not picked from a catalogue.",
    summary:
      "Supply of personal protective equipment against a defined specification: the hazard, the standard the item must meet, the quantities required and the delivery point.",
    image: {
      src: "/media/ppe-bench.jpg",
      alt: "A hard hat, safety harness and protective gloves arranged on a dark workbench.",
      caption: "Placeholder photography — to be replaced with product photography.",
    },
    covers: [
      "Protective equipment only works if it suits the hazard and fits the person wearing it. We source against a specification rather than a picture: what the task exposes people to, what the item has to meet, how many are needed and where they must arrive.",
      "Requests are quoted on the confirmed requirement — specification, quantity, delivery location and required date. We do not publish prices, because cost depends on specification, volume, brand and lead time, and a published figure would be misleading more often than it would be useful.",
      "If an item cannot be supplied to the specification you need, we will tell you rather than substitute something similar. Where certification or test documentation is available for an item, we will confirm this in the quotation.",
    ],
    audience: [
      "Construction and industrial sites equipping a workforce",
      "Organisations standardising PPE across multiple locations",
      "Project teams needing equipment delivered to a remote site",
      "Safety managers replacing or replenishing issued equipment",
    ],
    prepare: [
      {
        label: "Item and hazard",
        body: "What the equipment is for, and what it needs to protect against.",
      },
      {
        label: "Specification",
        body: "Any standard, size range, colour, branding or compatibility requirement.",
      },
      {
        label: "Quantities",
        body: "Number of units, and whether sizes need to be split.",
      },
      {
        label: "Delivery point",
        body: "Where the consignment must arrive, and any access or receiving constraints.",
      },
      {
        label: "Required date",
        body: "When you need it on site — this determines what is achievable.",
      },
    ],
    process: [
      {
        label: "Enquiry received",
        body: "Your requirement is logged against the specification you supplied.",
      },
      {
        label: "Sourcing and confirmation",
        body: "We confirm availability against your specification and required date.",
      },
      {
        label: "Quotation issued",
        body: "You receive a written quotation with specification, quantity and delivery terms.",
      },
      {
        label: "Order confirmed",
        body: "Supply is arranged once you accept the quotation.",
      },
    ],
    fields: [
      {
        name: "equipment",
        label: "Type of equipment",
        type: "text",
        required: true,
        placeholder: "For example: safety boots, hi-vis, fall-arrest harness",
      },
      { name: "quantity", label: "Quantity", type: "text", required: true },
      {
        name: "specification",
        label: "Required specifications",
        type: "textarea",
        required: true,
        full: true,
        placeholder:
          "Standards to be met, size range, colour, branding, compatibility with existing equipment.",
      },
      {
        name: "deliveryLocation",
        label: "Delivery location",
        type: "text",
        required: true,
      },
      {
        name: "deliveryDate",
        label: "Expected delivery date",
        type: "date",
      },
      { name: "notes", label: "Additional information", type: "textarea", full: true },
    ],
    formNote:
      "Prices are quoted against a confirmed specification and quantity. No price is published on this site.",
  },
  {
    slug: "rigging-lifting",
    code: "04",
    name: "Rigging & Lifting Services",
    navLabel: "Rigging & Lifting",
    short:
      "Planned lifting operations, supported by suitable equipment and documented method.",
    tagline: "Planned lifting operations, documented before the lift.",
    summary:
      "Rigging and lifting support for industrial, construction and installation work, planned around the load, the lifting point and the constraints of the site.",
    image: {
      src: "/media/rigging.jpg",
      alt: "Round slings, shackles and a rated hook laid out on steel plate.",
      caption: "Placeholder photography — to be replaced with EcoHealth site imagery.",
    },
    covers: [
      "Lifting work is planned before it is performed. We start from a description of the load, the lifting point and the site, then work out what the operation requires: equipment, method, exclusion zones and the people who need to be involved.",
      "We do not schedule a lift on the basis of a verbal description alone. Before an operation is confirmed we need the load weight and centre of gravity, the rigging available, ground and access conditions, and confirmation of who is responsible for the lifting plan on site.",
      "Where an operation needs a specialist engineering assessment, certified lifting plan or equipment we do not hold, we will tell you at enquiry stage. We do not present unverified guarantees about capacity or outcome.",
    ],
    audience: [
      "Plant and equipment installation projects",
      "Relocation of heavy machinery between sites",
      "Rooftop placement of generators, chillers or HVAC plant",
      "Construction work requiring planned, documented lifts",
    ],
    prepare: [
      {
        label: "The operation",
        body: "What has to be lifted, from where to where, and why.",
      },
      {
        label: "Load information",
        body: "Weight, dimensions, centre of gravity and lifting points. This is essential before anything can be planned.",
      },
      {
        label: "Site conditions",
        body: "Ground bearing, access, overhead obstructions, adjacent operations and working height.",
      },
      {
        label: "Timing",
        body: "The date the operation is needed, and any window imposed by other trades.",
      },
      {
        label: "Supporting documents",
        body: "Drawings, load data sheets or lift plans you already hold. We will request them if needed.",
      },
    ],
    process: [
      {
        label: "Enquiry received",
        body: "The operation is logged with the load and site information provided.",
      },
      {
        label: "Technical review",
        body: "We assess feasibility, equipment and method, and identify any information gaps.",
      },
      {
        label: "Method and price agreed",
        body: "The approach, responsibilities, equipment and price are set out in writing.",
      },
      {
        label: "Operation scheduled",
        body: "Work is scheduled once the method is accepted and site conditions are confirmed.",
      },
    ],
    fields: [
      {
        name: "operation",
        label: "Description of the operation",
        type: "textarea",
        required: true,
        full: true,
        placeholder:
          "What needs to be lifted, from where to where, and the constraint that makes it difficult.",
      },
      {
        name: "load",
        label: "Load weight and dimensions",
        type: "text",
        required: true,
        placeholder: "For example: 4.2 t generator, 3.1 m × 1.4 m",
      },
      {
        name: "liftingPoints",
        label: "Lifting points / centre of gravity",
        type: "text",
        placeholder: "Known lifting points, or note if these must be assessed",
      },
      { name: "location", label: "Project location", type: "text", required: true },
      { name: "date", label: "Expected date", type: "date" },
      {
        name: "constraints",
        label: "Site conditions and constraints",
        type: "textarea",
        full: true,
        placeholder:
          "Ground conditions, access width, overhead lines, working height, other trades on site.",
      },
      {
        name: "attachments",
        label: "Supporting documents",
        type: "text",
        hint: "Secure file upload is not yet enabled. Note which documents you hold and we will request them directly.",
        full: true,
      },
    ],
    formNote:
      "Lifting operations are planned and documented before scheduling. No capacity or safety guarantee is implied by submitting an enquiry.",
  },
  {
    slug: "safety-training",
    code: "05",
    name: "Professional Safety Training",
    navLabel: "Safety Training",
    short:
      "Scheduled and onsite training for teams, with assessment and certification where configured.",
    tagline: "Training that changes what people do on site.",
    summary:
      "Professional training for individuals and teams, delivered in scheduled sessions, on company premises or in a blended format, with assessment and certification.",
    image: {
      src: "/media/training-room.jpg",
      alt: "An empty training room with desks and morning light across the floor.",
      caption: "Placeholder photography — to be replaced with EcoHealth training imagery.",
    },
    covers: [
      "Training is delivered through our training programme, which runs scheduled courses for individuals and arranged sessions for organisations. Each course states its target audience, prerequisites and learning objectives before anyone registers.",
      "Not every course is available in every format. Classroom, onsite, online and blended delivery are supported where the course design allows it, and the available formats are shown against each course.",
      "Registration is a request, not an automatic place. Registrations are reviewed before confirmation, and certificates are issued only after the attendance and assessment requirements configured for that course have been met.",
    ],
    audience: [
      "Individuals needing a recognised course for employment or site access",
      "Employers training teams on their own premises",
      "Contractors who must evidence competence to a client",
      "Organisations building an internal training plan",
    ],
    prepare: [
      {
        label: "For individuals",
        body: "The course you are interested in, your preferred session and any prerequisite you already hold.",
      },
      {
        label: "For organisations",
        body: "Number of participants, roles, preferred dates, location and delivery format.",
      },
      {
        label: "For certificate requirements",
        body: "Who needs to hold the certificate, and by when.",
      },
    ],
    process: [
      {
        label: "Choose a course",
        body: "Review the course page: objectives, audience, prerequisites, duration and available sessions.",
      },
      {
        label: "Submit a registration or request",
        body: "Individuals register for a session. Organisations submit a corporate training request.",
      },
      {
        label: "Reviewed and confirmed",
        body: "Staff confirm the place or prepare a proposal. Payment is recorded against an invoice.",
      },
      {
        label: "Attend, assess, certify",
        body: "Certificates are issued when the configured attendance and assessment requirements are met.",
      },
    ],
    fields: [
      { name: "course", label: "Course of interest", type: "text" },
      {
        name: "participants",
        label: "Number of participants",
        type: "number",
        required: true,
      },
      {
        name: "format",
        label: "Preferred delivery format",
        type: "select",
        required: true,
        options: ["Classroom", "Onsite at our premises", "Online", "Blended", "Not yet decided"],
      },
      { name: "preferredDates", label: "Preferred dates", type: "text" },
      { name: "location", label: "Training location", type: "text" },
      { name: "requirement", label: "Training requirement", type: "textarea", full: true },
    ],
    formNote:
      "Use this form for general training enquiries. Corporate group bookings follow the dedicated request process on the training page.",
  },
  {
    slug: "environmental-management",
    code: "06",
    name: "Environmental Management",
    navLabel: "Environmental Management",
    short:
      "Practical arrangements and records for managing environmental aspects of an operation.",
    tagline: "Environmental control that holds up under scrutiny.",
    summary:
      "Support for the environmental side of operations: identifying aspects and impacts, putting management arrangements in place, and keeping the records that demonstrate control.",
    image: {
      src: "/media/environment.jpg",
      alt: "A rehabilitated green hillside with young trees and a stone retaining wall at golden hour.",
      caption: "Placeholder photography — to be replaced with EcoHealth project imagery.",
    },
    covers: [
      "Environmental management is mostly about ordinary operational decisions: what is stored where, how runoff and dust are controlled, how waste is separated, and what is written down afterwards. We help organisations make those decisions deliberately and record them consistently.",
      "Engagements typically cover the identification of environmental aspects and impacts, the arrangements required to control them, and the monitoring and records that show the arrangements are working.",
      "We provide advisory and management support. We are not a regulator and we do not issue permits or licences. Where an approval from an authority is required, we will identify it and help you prepare the information, but the decision rests with that authority.",
    ],
    audience: [
      "Operations with environmental conditions attached to a contract or lease",
      "Sites preparing for a client or authority environmental review",
      "Organisations formalising environmental arrangements for the first time",
      "Projects that need environmental records maintained through construction",
    ],
    prepare: [
      {
        label: "The operation",
        body: "What the site does, and the environmental aspects you already know about.",
      },
      {
        label: "The requirement",
        body: "Whether you need a review, a documented management arrangement, monitoring, or records support.",
      },
      {
        label: "Any external obligation",
        body: "A contract clause, lender requirement, lease condition or authority request that drives the work.",
      },
      {
        label: "Current records",
        body: "What monitoring or documentation already exists.",
      },
    ],
    process: [
      {
        label: "Enquiry received",
        body: "Your requirement is logged and reviewed by the environmental lead.",
      },
      {
        label: "Scoping",
        body: "We confirm the site, the aspects in scope and any information we need to see.",
      },
      {
        label: "Written scope",
        body: "Deliverables, records and fee are agreed before work starts.",
      },
      {
        label: "Delivery and handover",
        body: "Arrangements and records are handed over with a briefing for the people who will maintain them.",
      },
    ],
    fields: [
      { name: "organisation", label: "Organisation", type: "text", required: true },
      {
        name: "requirement",
        label: "Environmental requirement",
        type: "textarea",
        required: true,
        full: true,
        placeholder:
          "For example: we need documented environmental arrangements for a construction contract.",
      },
      { name: "location", label: "Site location", type: "text", required: true },
      {
        name: "driver",
        label: "What is driving the requirement",
        type: "select",
        options: [
          "Client or contract condition",
          "Authority request",
          "Internal improvement",
          "Lender or investor requirement",
          "Other",
        ],
      },
      { name: "records", label: "Existing monitoring or records", type: "text", full: true },
    ],
    formNote:
      "This service is advisory. Statutory approvals and permits remain the responsibility of the relevant authority.",
  },
  {
    slug: "telecom-field-support",
    code: "07",
    name: "Telecommunications Field Support",
    navLabel: "Telecom Field Support",
    short:
      "Field attendance and installation support coordinated with your technical team.",
    tagline: "Field support that keeps technical teams moving.",
    summary:
      "Field support for telecommunications infrastructure — site attendance, installation support and coordination with the client's technical team — scoped against the specific task.",
    image: {
      src: "/media/telecom.jpg",
      alt: "A telecommunications lattice mast with feeder cable and an equipment cabinet at its base.",
      caption: "Placeholder photography — to be replaced with EcoHealth field imagery.",
    },
    covers: [
      "Field support is scoped task by task. We attend site, support installation and coordinate with the technical team responsible for the network, working to the access, safety and reporting requirements of the site.",
      "Because capability depends on the specific task, we confirm scope in writing before attendance: what is to be done, what access and equipment are required, who supervises the work and how it is reported.",
      "Where a task requires a competence, licence or authorisation we do not hold, we will say so at enquiry stage.",
    ],
    audience: [
      "Network operators and infrastructure contractors needing field attendance",
      "Projects requiring site coordination alongside a technical team",
      "Organisations needing recurring site support in a defined area",
    ],
    prepare: [
      {
        label: "The task",
        body: "What needs to be done on site, in as much technical detail as you can give.",
      },
      {
        label: "The site",
        body: "Location, access arrangements, site induction and any permit-to-work requirements.",
      },
      {
        label: "Supervision and reporting",
        body: "Who directs the work, and what report or evidence you need afterwards.",
      },
      {
        label: "Timing",
        body: "The window in which the work must be completed.",
      },
    ],
    process: [
      {
        label: "Enquiry received",
        body: "The task and site details are logged for technical review.",
      },
      {
        label: "Scope confirmation",
        body: "We confirm whether the task is within scope and what it requires.",
      },
      {
        label: "Attendance agreed",
        body: "Access, supervision, reporting and price are agreed in writing.",
      },
      {
        label: "Field attendance",
        body: "Work is carried out to the agreed scope and reported back.",
      },
    ],
    fields: [
      { name: "organisation", label: "Organisation", type: "text", required: true },
      {
        name: "task",
        label: "Technical requirement",
        type: "textarea",
        required: true,
        full: true,
        placeholder:
          "Describe the task, the equipment involved and the outcome required.",
      },
      { name: "site", label: "Site location", type: "text", required: true },
      {
        name: "access",
        label: "Access and permit requirements",
        type: "text",
        placeholder: "Induction, permit-to-work, escort, PPE requirements",
      },
      { name: "timing", label: "Required timing", type: "text" },
      {
        name: "reporting",
        label: "Reporting or evidence required",
        type: "textarea",
        full: true,
      },
    ],
    formNote:
      "Field support is confirmed only after the task, access arrangements and reporting requirements have been agreed.",
  },
  {
    slug: "waste-management",
    code: "08",
    name: "Waste Management",
    navLabel: "Waste Management",
    short:
      "Segregated collection and documented movement of commercial and industrial waste streams.",
    tagline: "Waste handled as a managed stream, not a disposal problem.",
    summary:
      "Collection and management arrangements for commercial and industrial waste, with segregation at source and documented movement of each stream.",
    image: {
      src: "/media/waste-bay.jpg",
      alt: "A tidy waste segregation bay with separated roster bays, drums and baled cardboard.",
      caption: "Placeholder photography — to be replaced with EcoHealth site imagery.",
    },
    covers: [
      "Waste becomes a problem when streams are mixed. We start by separating what a site actually produces, then agree how each stream is stored, collected and recorded.",
      "For each stream we confirm in writing the treatment or disposal route and what documentation you will receive. We only accept streams we can handle lawfully and appropriately, and we will decline a stream we cannot.",
      "Recurring collection is scheduled around your operation, with the volumes and frequencies agreed rather than assumed.",
    ],
    audience: [
      "Commercial premises and institutions producing regular waste streams",
      "Construction and fit-out projects with demolition or packaging waste",
      "Industrial operations with segregated or hazardous streams",
      "Sites that must evidence waste movement to a client or authority",
    ],
    prepare: [
      {
        label: "The streams",
        body: "What waste the site produces, roughly how much and how often.",
      },
      {
        label: "Current arrangement",
        body: "How it is stored and collected today, and what is not working.",
      },
      {
        label: "Site access",
        body: "Vehicle access, storage space and collection windows.",
      },
      {
        label: "Documentation needs",
        body: "What evidence of collection or disposal you are required to hold.",
      },
    ],
    process: [
      {
        label: "Enquiry received",
        body: "Your streams and volumes are logged for review.",
      },
      {
        label: "Site assessment",
        body: "Where needed, we look at storage, segregation and access before proposing an arrangement.",
      },
      {
        label: "Arrangement proposed",
        body: "Streams, frequency, equipment and documentation are set out in writing.",
      },
      {
        label: "Collections begin",
        body: "Service starts once the arrangement is accepted.",
      },
    ],
    fields: [
      { name: "organisation", label: "Organisation", type: "text", required: true },
      {
        name: "streams",
        label: "Waste streams",
        type: "textarea",
        required: true,
        full: true,
        placeholder:
          "For example: general office waste, packaging cardboard, scrap metal, used oil.",
      },
      {
        name: "volume",
        label: "Approximate volume and frequency",
        type: "text",
        placeholder: "For example: 2 skips per week",
      },
      { name: "site", label: "Site location", type: "text", required: true },
      { name: "access", label: "Site access notes", type: "text" },
      { name: "notes", label: "Additional information", type: "textarea", full: true },
    ],
    formNote:
      "Each waste stream is accepted only after the treatment or disposal route and documentation have been confirmed in writing.",
  },
];

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export const serviceSlugs = services.map((s) => s.slug);
