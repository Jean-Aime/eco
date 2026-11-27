/**
 * Seed catalogue.
 *
 * The service areas and training courses EcoHealth & Transport Solutions
 * offers, written out so a fresh database is immediately useful in
 * administration and on the public site. Prices are indicative
 * per-participant fees in RWF for scheduled classroom places; corporate and
 * onsite delivery is quoted separately.
 *
 * Applied automatically once, the first time the catalogue is read. Afterwards
 * the database is the authority and administration edits are never overwritten.
 */

export type ServiceSeed = {
  code: string;
  name: string;
  slug: string;
  category: string;
  short: string;
  summary: string;
  deliverables: string[];
  audience: string[];
};

export type SessionSeed = {
  startsOn: string;
  endsOn?: string;
  location: string;
  format: string;
  seats: number;
  status: "scheduled" | "full" | "cancelled";
};

export type CourseSeed = {
  code: string;
  title: string;
  category: string;
  level: "Awareness" | "Operator" | "Supervisor";
  durationHours: number;
  formats: string[];
  feeRwf: number | null;
  certificate: string;
  summary: string;
  outcomes: string[];
  audience: string;
  sessions: SessionSeed[];
};

export type VehicleSeed = {
  name: string;
  category: string;
  seats: number;
  transmission: "Automatic" | "Manual";
  fuel: "Petrol" | "Diesel";
  rateRwf: number | null;
  summary: string;
};

const KIGALI_ROOM = "EcoHealth training room, Kicukiro, Kigali";

export const seedServices: ServiceSeed[] = [
  {
    code: "01",
    name: "Environmental Health & Safety Consultancy",
    slug: "ehs-consultancy",
    category: "Advisory",
    short:
      "Safety systems built around how your site actually works — from risk assessment to audit readiness.",
    summary:
      "Advisory support for organisations that need to understand their environmental, health and safety obligations and turn them into workable procedures, records and day-to-day site practice.",
    deliverables: [
      "Review of the existing health and safety arrangements and documentation",
      "Risk assessments and safe work procedures written for the tasks on your site",
      "Incident recording, investigation and corrective action templates",
      "Support preparing for a client audit or a regulator inspection",
      "Written scope, deliverables and fee agreed before any work begins",
    ],
    audience: [
      "Organisations preparing for a client audit or regulatory inspection",
      "Sites operating without formal health and safety documentation",
      "Contractors who need risk assessments and method statements for a tender",
      "Operations expanding into new premises, plant or processes",
    ],
  },
  {
    code: "02",
    name: "Transport & Logistics",
    slug: "transport-logistics",
    category: "Logistics",
    short:
      "Coordinated movement of cargo and personnel, planned around site access and handling constraints.",
    summary:
      "Transport for cargo and personnel, planned from collection point to destination and coordinated around the handling and access constraints of the site.",
    deliverables: [
      "Cargo and personnel movements planned from collection to destination",
      "Vehicle configuration matched to load dimensions and site access",
      "Loading and offloading arrangements confirmed in advance",
      "Route, permit and site-induction requirements checked",
      "Written confirmation, conditions and price before a movement is booked",
    ],
    audience: [
      "Businesses moving equipment or materials between sites",
      "Project teams requiring personnel transport for a defined period",
      "Organisations with scheduled or recurring movements",
      "Operations needing awkward or heavy items moved with lifting support",
    ],
  },
  {
    code: "03",
    name: "PPE Supply",
    slug: "ppe-supply",
    category: "Supply",
    short:
      "Protective equipment procured against a written specification, quantity and delivery point.",
    summary:
      "Supply of personal protective equipment against a defined specification: the hazard, the standard the item must meet, the quantities required and the delivery point.",
    deliverables: [
      "Sourcing against the hazard, standard and size range you specify",
      "Written quotation covering specification, quantity and delivery terms",
      "Certification and test documentation confirmed where available",
      "Delivery to site, including remote and restricted locations",
      "Replenishment arrangements for equipment already issued",
    ],
    audience: [
      "Construction and industrial sites equipping a workforce",
      "Organisations standardising PPE across multiple locations",
      "Project teams needing equipment delivered to a remote site",
      "Safety managers replacing or replenishing issued equipment",
    ],
  },
  {
    code: "04",
    name: "Rigging & Lifting Services",
    slug: "rigging-lifting",
    category: "Field operations",
    short:
      "Planned lifting operations, supported by suitable equipment and a documented method.",
    summary:
      "Rigging and lifting support for industrial, construction and installation work, planned around the load, the lifting point and the constraints of the site.",
    deliverables: [
      "Technical review of the load, lifting points and site conditions",
      "Lifting method and equipment selection agreed in writing",
      "Exclusion zones, roles and responsibilities defined before the lift",
      "Rigging crew and equipment mobilised to the agreed method",
      "Operations needing a certified engineering assessment identified up front",
    ],
    audience: [
      "Plant and equipment installation projects",
      "Relocation of heavy machinery between sites",
      "Rooftop placement of generators, chillers or HVAC plant",
      "Construction work requiring planned, documented lifts",
    ],
  },
  {
    code: "05",
    name: "Professional Safety Training",
    slug: "safety-training",
    category: "Training",
    short:
      "Scheduled and onsite training for teams, with assessment and certification on completion.",
    summary:
      "Professional training for individuals and teams, delivered in scheduled sessions, on company premises or in a blended format, with assessment and certification.",
    deliverables: [
      "Scheduled classroom courses for individual learners",
      "Onsite delivery at your premises for a defined group",
      "Learning objectives, audience and prerequisites stated before registration",
      "Attendance records and certificates issued only after the assessment is met",
      "A published catalogue maintained from the training programme",
    ],
    audience: [
      "Individuals needing a recognised course for employment or site access",
      "Employers training teams on their own premises",
      "Contractors who must evidence competence to a client",
      "Organisations building an internal training plan",
    ],
  },
  {
    code: "06",
    name: "Environmental Management",
    slug: "environmental-management",
    category: "Advisory",
    short:
      "Practical arrangements and records for managing the environmental aspects of an operation.",
    summary:
      "Support for the environmental side of operations: identifying aspects and impacts, putting management arrangements in place, and keeping the records that demonstrate control.",
    deliverables: [
      "Identification of environmental aspects and their impacts",
      "Control arrangements for storage, runoff, dust, noise and waste",
      "Monitoring schedule and records that demonstrate the controls are working",
      "Preparation of the information an authority approval requires",
      "Handover briefing for the people who will maintain the system",
    ],
    audience: [
      "Operations with environmental conditions attached to a contract or lease",
      "Sites preparing for a client or authority environmental review",
      "Organisations formalising environmental arrangements for the first time",
      "Projects that need environmental records maintained through construction",
    ],
  },
  {
    code: "07",
    name: "Telecommunications Field Support",
    slug: "telecom-field-support",
    category: "Field operations",
    short:
      "Field attendance and installation support coordinated with your technical team.",
    summary:
      "Field support for telecommunications infrastructure — site attendance, installation support and coordination with the client's technical team — scoped against the specific task.",
    deliverables: [
      "Site attendance and installation support scoped task by task",
      "Coordination with the technical team responsible for the network",
      "Access, induction and permit-to-work arrangements confirmed before attendance",
      "Work reported back with written and photographic evidence",
      "Recurring site support in a defined area where that is useful",
    ],
    audience: [
      "Network operators and infrastructure contractors needing field attendance",
      "Projects requiring site coordination alongside a technical team",
      "Organisations needing recurring site support in a defined area",
    ],
  },
  {
    code: "08",
    name: "Waste Management",
    slug: "waste-management",
    category: "Field operations",
    short:
      "Segregated collection and documented movement of commercial and industrial waste streams.",
    summary:
      "Collection and management arrangements for commercial and industrial waste, with segregation at source and documented movement of each stream.",
    deliverables: [
      "Segregation of the waste streams the site actually produces",
      "Storage, collection frequency and equipment agreed per stream",
      "Treatment or disposal route confirmed in writing for each stream",
      "Movement documentation suitable as client or authority evidence",
      "Recurring collections scheduled around the operation",
    ],
    audience: [
      "Commercial premises and institutions producing regular waste streams",
      "Construction and fit-out projects with demolition or packaging waste",
      "Industrial operations with segregated or hazardous streams",
      "Sites that must evidence waste movement to a client or authority",
    ],
  },
];

export const seedCourses: CourseSeed[] = [
  {
    code: "TR-01",
    title: "Occupational Health & Safety Induction",
    category: "Core safety",
    level: "Awareness",
    durationHours: 8,
    formats: ["Classroom", "Onsite", "Online"],
    feeRwf: 35000,
    certificate: "EcoHealth certificate of attendance",
    summary:
      "A one-day introduction to the health and safety rules that apply on an industrial, construction or logistics site, and to the behaviour expected of everyone working there.",
    outcomes: [
      "Recognise the main hazards on a typical site and how they are controlled",
      "Follow the site's safety rules, signage and reporting channels",
      "Select and check basic PPE before starting work",
      "Respond correctly to an emergency alarm and evacuation instruction",
    ],
    audience: "New employees, contractors, visitors and staff moving into an operational role.",
    sessions: [
      {
        startsOn: "2026-12-07",
        location: KIGALI_ROOM,
        format: "Classroom",
        seats: 20,
        status: "scheduled",
      },
      {
        startsOn: "2027-01-11",
        location: KIGALI_ROOM,
        format: "Classroom",
        seats: 20,
        status: "scheduled",
      },
    ],
  },
  {
    code: "TR-02",
    title: "Hazard Identification & Risk Assessment",
    category: "Supervisory",
    level: "Supervisor",
    durationHours: 16,
    formats: ["Classroom", "Onsite", "Blended"],
    feeRwf: 95000,
    certificate: "EcoHealth certificate of completion",
    summary:
      "Two days on identifying hazards, assessing risk and writing an assessment a supervisor can actually use on the floor.",
    outcomes: [
      "Break a task into steps and identify the hazards at each one",
      "Assess likelihood and severity consistently across assessors",
      "Write controls following the hierarchy of control, not a list of PPE",
      "Review and update an assessment when the task or equipment changes",
    ],
    audience:
      "Supervisors, safety officers and team leaders responsible for assessments.",
    sessions: [
      {
        startsOn: "2026-12-14",
        endsOn: "2026-12-15",
        location: KIGALI_ROOM,
        format: "Classroom",
        seats: 16,
        status: "scheduled",
      },
    ],
  },
  {
    code: "TR-03",
    title: "Working at Height & Fall Protection",
    category: "Work at height",
    level: "Operator",
    durationHours: 16,
    formats: ["Classroom", "Onsite", "Blended"],
    feeRwf: 120000,
    certificate: "EcoHealth certificate of completion",
    summary:
      "Practical training for people who work from ladders, scaffolds, roofs or elevated platforms, covering access selection, fall protection and rescue arrangements.",
    outcomes: [
      "Select the correct access equipment for a task",
      "Inspect harnesses, lanyards and anchor points before use",
      "Plan a rescue for a fallen worker instead of relying on emergency services alone",
      "Recognise when a task needs a specialist rather than a ladder",
    ],
    audience: "Technicians, installers, maintenance staff and supervisors of work at height.",
    sessions: [
      {
        startsOn: "2026-12-09",
        endsOn: "2026-12-10",
        location: KIGALI_ROOM,
        format: "Classroom",
        seats: 14,
        status: "scheduled",
      },
    ],
  },
  {
    code: "TR-04",
    title: "Rigging, Slinging & Lifting Operations",
    category: "Lifting",
    level: "Operator",
    durationHours: 24,
    formats: ["Classroom", "Onsite", "Blended"],
    feeRwf: 165000,
    certificate: "EcoHealth certificate of completion",
    summary:
      "Three days of rigging and slinging training, from reading a load to directing a crane and recognising when a lift needs a documented plan.",
    outcomes: [
      "Read a load's weight, centre of gravity and lifting points",
      "Select and inspect slings, shackles and lifting accessories",
      "Direct a crane operator using standard hand and radio signals",
      "Recognise when a lift requires a plan or an engineering assessment",
    ],
    audience: "Riggers, slingers, crane teams and site supervisors responsible for lifts.",
    sessions: [
      {
        startsOn: "2027-01-18",
        endsOn: "2027-01-20",
        location: KIGALI_ROOM,
        format: "Classroom",
        seats: 12,
        status: "scheduled",
      },
    ],
  },
  {
    code: "TR-05",
    title: "Scaffolding Erection & Inspection Awareness",
    category: "Work at height",
    level: "Operator",
    durationHours: 24,
    formats: ["Onsite", "Blended"],
    feeRwf: 150000,
    certificate: "EcoHealth certificate of completion",
    summary:
      "Erection, alteration and inspection of tubular scaffolding, with the checks that must be completed before a scaffold is handed over for use.",
    outcomes: [
      "Identify the components of a tubular scaffold and their purpose",
      "Erect, alter and dismantle to the design and manufacturer instructions",
      "Carry out the pre-use and weekly inspection checks",
      "Hand over a scaffold with the tag and record completed",
    ],
    audience: "Scaffolders, site supervisors and safety officers who sign scaffolds off.",
    sessions: [],
  },
  {
    code: "TR-06",
    title: "Confined Space Entry & Rescue Awareness",
    category: "High risk",
    level: "Operator",
    durationHours: 16,
    formats: ["Onsite"],
    feeRwf: 140000,
    certificate: "EcoHealth certificate of completion",
    summary:
      "Entry into tanks, pits, sewers and vessels: atmosphere testing, permits, standby arrangements and the rescue plan that must exist before anyone enters.",
    outcomes: [
      "Identify a confined space and the hazards it presents",
      "Interpret atmosphere test results and the need for continuous monitoring",
      "Set up the permit, standby person and communication arrangements",
      "Describe the rescue options and their limits before entry begins",
    ],
    audience: "Maintenance crews, utility teams and contractors entering confined spaces.",
    sessions: [],
  },
  {
    code: "TR-07",
    title: "First Aid at Work",
    category: "Emergency response",
    level: "Operator",
    durationHours: 16,
    formats: ["Classroom", "Onsite"],
    feeRwf: 90000,
    certificate: "EcoHealth certificate of completion",
    summary:
      "Two days of practical first aid for workplace injuries, from scene assessment and CPR to bleeding, burns and casualty handling.",
    outcomes: [
      "Assess a scene and a casualty safely before helping",
      "Perform CPR and place an unresponsive casualty in the recovery position",
      "Control bleeding and dress wounds with the materials available",
      "Hand over a casualty clearly to emergency services",
    ],
    audience: "Appointed first aiders, site supervisors and anyone named in an emergency plan.",
    sessions: [
      {
        startsOn: "2026-12-11",
        endsOn: "2026-12-12",
        location: KIGALI_ROOM,
        format: "Classroom",
        seats: 18,
        status: "scheduled",
      },
    ],
  },
  {
    code: "TR-08",
    title: "Fire Safety & Fire Warden Duties",
    category: "Emergency response",
    level: "Awareness",
    durationHours: 8,
    formats: ["Classroom", "Onsite"],
    feeRwf: 50000,
    certificate: "EcoHealth certificate of attendance",
    summary:
      "Fire prevention, extinguisher use and the duties of a fire warden during an evacuation, delivered with a practical extinguisher session where the site allows it.",
    outcomes: [
      "Identify common ignition sources and the controls that remove them",
      "Select and use the correct extinguisher for a small fire",
      "Carry out fire warden duties during an evacuation",
      "Record the drill, the roll call and any corrective actions",
    ],
    audience: "Fire wardens, facilities staff and floor marshals.",
    sessions: [
      {
        startsOn: "2026-12-18",
        location: KIGALI_ROOM,
        format: "Classroom",
        seats: 20,
        status: "scheduled",
      },
    ],
  },
  {
    code: "TR-09",
    title: "Incident Investigation & Root Cause Analysis",
    category: "Supervisory",
    level: "Supervisor",
    durationHours: 16,
    formats: ["Classroom", "Online", "Blended"],
    feeRwf: 125000,
    certificate: "EcoHealth certificate of completion",
    summary:
      "How to investigate an incident so the findings change practice: gathering evidence, interviewing, separating cause from blame and writing recommendations that are followed.",
    outcomes: [
      "Secure a scene and gather evidence before it is lost",
      "Interview witnesses without leading them",
      "Distinguish immediate causes from underlying management factors",
      "Write recommendations with an owner and a completion date",
    ],
    audience: "Managers, supervisors and safety officers who investigate incidents.",
    sessions: [],
  },
  {
    code: "TR-10",
    title: "Permit to Work & Lockout/Tagout",
    category: "High risk",
    level: "Supervisor",
    durationHours: 16,
    formats: ["Classroom", "Onsite"],
    feeRwf: 115000,
    certificate: "EcoHealth certificate of completion",
    summary:
      "The permit-to-work system and energy isolation for maintenance on plant: who authorises work, how isolation is proved, and how handover is recorded.",
    outcomes: [
      "Decide when a permit to work is required and who may authorise it",
      "Identify all energy sources for a piece of plant",
      "Apply lockout, tagout and prove dead before work begins",
      "Record handover, completion and cancellation of a permit",
    ],
    audience: "Maintenance supervisors, plant engineers and permit issuers.",
    sessions: [],
  },
  {
    code: "TR-11",
    title: "Manual Handling & Ergonomics",
    category: "Core safety",
    level: "Awareness",
    durationHours: 4,
    formats: ["Classroom", "Online"],
    feeRwf: 28000,
    certificate: "EcoHealth certificate of attendance",
    summary:
      "A half-day session on lifting, carrying and repetitive work, with practical technique and the changes to a workstation that prevent most back injuries.",
    outcomes: [
      "Assess a load and the route before lifting it",
      "Use safe lifting and team-lifting technique",
      "Adjust a workstation to remove unnecessary strain",
      "Report pain early instead of working through it",
    ],
    audience: "Warehouse, stores, catering, cleaning and office staff.",
    sessions: [
      {
        startsOn: "2026-12-04",
        location: KIGALI_ROOM,
        format: "Classroom",
        seats: 24,
        status: "scheduled",
      },
    ],
  },
  {
    code: "TR-12",
    title: "Defensive & Fleet Safety Driving",
    category: "Fleet",
    level: "Operator",
    durationHours: 8,
    formats: ["Classroom", "Onsite"],
    feeRwf: 65000,
    certificate: "EcoHealth certificate of completion",
    summary:
      "Defensive driving for staff who drive for work: hazard perception, following distance, load security and the checks that belong on a daily vehicle inspection.",
    outcomes: [
      "Carry out a daily pre-trip vehicle inspection",
      "Apply following distance and speed judgement to local road conditions",
      "Secure a load and check it before departure",
      "Plan a journey around fatigue, weather and night driving",
    ],
    audience: "Drivers of company vehicles, pool cars and light delivery fleets.",
    sessions: [],
  },
  {
    code: "TR-13",
    title: "Environmental Awareness & Waste Segregation",
    category: "Environmental",
    level: "Awareness",
    durationHours: 8,
    formats: ["Classroom", "Onsite", "Online"],
    feeRwf: 45000,
    certificate: "EcoHealth certificate of attendance",
    summary:
      "What an operation's environmental obligations mean in practice: spill response, waste segregation, storage and the records that show the controls were carried out.",
    outcomes: [
      "Identify the environmental aspects of your own work area",
      "Segregate waste into the correct streams at the point of production",
      "Respond to a small spill with the materials on site",
      "Complete the records that evidence the controls were applied",
    ],
    audience: "Operations staff, cleaners, stores and site environmental officers.",
    sessions: [
      {
        startsOn: "2026-12-16",
        location: KIGALI_ROOM,
        format: "Classroom",
        seats: 20,
        status: "scheduled",
      },
    ],
  },
  {
    code: "TR-14",
    title: "PPE Selection, Use & Care",
    category: "Core safety",
    level: "Awareness",
    durationHours: 4,
    formats: ["Classroom", "Onsite"],
    feeRwf: 28000,
    certificate: "EcoHealth certificate of attendance",
    summary:
      "Choosing protective equipment for the actual hazard, checking it before use, wearing it correctly and knowing when it must be replaced.",
    outcomes: [
      "Match equipment to the hazard rather than to habit",
      "Check fit, condition and compatibility before use",
      "Store, clean and inspect issued equipment correctly",
      "Recognise when an item is damaged and must be withdrawn",
    ],
    audience: "All operational staff, stores personnel and PPE issuers.",
    sessions: [],
  },
];

/**
 * Vehicle types offered for hire. Rates stay on request until a published
 * figure is approved for a vehicle; the office confirms availability and the
 * rate in writing before a reservation exists.
 */
export const seedVehicles: VehicleSeed[] = [
  {
    name: "Toyota Land Cruiser Prado",
    category: "SUV / 4x4",
    seats: 7,
    transmission: "Automatic",
    fuel: "Petrol",
    rateRwf: null,
    summary:
      "Four-wheel drive for field visits and upcountry assignments where the road runs out before the site does.",
  },
  {
    name: "Toyota Hiace",
    category: "Minibus",
    seats: 14,
    transmission: "Manual",
    fuel: "Diesel",
    rateRwf: null,
    summary:
      "Crew transport for project teams, site rotations and airport pickups with luggage.",
  },
  {
    name: "Toyota Hilux Double Cab",
    category: "Pickup",
    seats: 5,
    transmission: "Manual",
    fuel: "Diesel",
    rateRwf: null,
    summary:
      "A load bed for equipment, samples and site materials, with seating for the team up front.",
  },
  {
    name: "Toyota Corolla",
    category: "Saloon",
    seats: 5,
    transmission: "Automatic",
    fuel: "Petrol",
    rateRwf: null,
    summary:
      "City transfers, meetings and visitor pickups in Kigali where a large vehicle is unnecessary.",
  },
  {
    name: "Toyota Coaster",
    category: "Bus",
    seats: 26,
    transmission: "Manual",
    fuel: "Diesel",
    rateRwf: null,
    summary:
      "Larger groups, corporate shuttles and training cohorts moving together on one vehicle.",
  },
];
