import type { RowDataPacket } from "mysql2/promise";
import { ensureSchema, getPool, query } from "@/lib/db";
import type { EnquiryPriority, EnquiryStatus } from "@/lib/enquiry-store";

export const DEMO_WORKSPACE_SEED_KEY = "demo_workspace_seed_v1";

const LOCK_NAME = "ecohealth_demo_workspace_seed_v1";
const DAY_MS = 24 * 60 * 60 * 1000;
const DEMO_NOTE =
  "Demo workspace sample data. This is not a real customer or service request.";

type DemoScenario = {
  service: string;
  status: EnquiryStatus;
  priority: EnquiryPriority;
  daysAgo: number;
  fields: Record<string, string>;
  clientUpdate?: string;
};

const scenarios: DemoScenario[] = [
  {
    service: "ehs-consultancy",
    status: "new",
    priority: "high",
    daysAgo: 0,
    fields: {
      industry: "Construction",
      requirement: "Sample request for a site risk assessment and safety procedure review.",
      location: "Demo site, Kigali",
      arrangement: "Site visit",
    },
  },
  {
    service: "transport-logistics",
    status: "reviewing",
    priority: "normal",
    daysAgo: 1,
    fields: {
      serviceType: "Cargo",
      cargoDetail: "Sample movement of packaged equipment; dimensions to be confirmed.",
      pickup: "Demo depot, Kigali",
      destination: "Demo project site, Musanze",
      timing: "Within two weeks",
    },
  },
  {
    service: "ppe-supply",
    status: "quoted",
    priority: "normal",
    daysAgo: 2,
    fields: {
      equipment: "Safety helmets and high-visibility vests",
      quantity: "25",
      specification: "Sample request; standards and sizes to be confirmed.",
      deliveryLocation: "Demo site, Kigali",
    },
    clientUpdate:
      "Demo update: a sample quotation has been prepared for review. No real order or price is attached to this record.",
  },
  {
    service: "rigging-lifting",
    status: "proposal",
    priority: "urgent",
    daysAgo: 4,
    fields: {
      operation: "Sample lift of packaged plant equipment between two demo work areas.",
      load: "Sample only; verified weight and dimensions required before planning.",
      liftingPoints: "To be confirmed during a site assessment.",
      site: "Demo industrial site, Kigali",
    },
  },
  {
    service: "safety-training",
    status: "awaiting_client",
    priority: "normal",
    daysAgo: 6,
    fields: {
      course: "Occupational Health & Safety Induction",
      participants: "12",
      format: "Onsite at our premises",
      preferredDates: "Sample dates, to be agreed",
      location: "Demo training site, Kigali",
      requirement: "Example group training request for workflow demonstration.",
    },
  },
  {
    service: "environmental-management",
    status: "accepted",
    priority: "normal",
    daysAgo: 8,
    fields: {
      requirement: "Sample request for environmental controls and record-keeping guidance.",
      location: "Demo site, Huye",
      driver: "Internal improvement",
    },
  },
  {
    service: "telecom-field-support",
    status: "in_progress",
    priority: "high",
    daysAgo: 10,
    fields: {
      task: "Sample field attendance and installation coordination request.",
      site: "Demo site, Rubavu",
      access: "Example access and permit requirements to be confirmed.",
      timing: "Sample schedule",
      reporting: "Example written completion report",
    },
  },
  {
    service: "waste-management",
    status: "completed",
    priority: "normal",
    daysAgo: 12,
    fields: {
      streams: "Sample: packaging cardboard and general office waste.",
      volume: "Example weekly collection",
      site: "Demo office, Kigali",
      access: "Example access notes",
      notes: "Demonstration record only; no collection has taken place.",
    },
    clientUpdate:
      "Demo update: this example shows a completed workflow. No real service was delivered.",
  },
  {
    service: "car-rental",
    status: "contacted",
    priority: "normal",
    daysAgo: 3,
    fields: {
      vehicleCategory: "SUV / 4x4",
      driver: "With driver",
      pickupLocation: "Demo pickup point, Kigali",
      usage: "Example field visits between demo locations",
      pickupDate: futureDate(14),
      returnDate: futureDate(17),
      passengers: "4",
      requests: "Sample request; availability and terms are not confirmed.",
    },
  },
  {
    service: "corporate-training",
    status: "closed",
    priority: "normal",
    daysAgo: 13,
    fields: {
      participants: "18",
      delivery: "Onsite at our premises",
      preferredDates: "Example dates, subject to confirmation",
      location: "Demo premises, Kigali",
      requirements: "Sample request to demonstrate the closed stage.",
      additional: "No booking or training delivery is associated with this sample.",
    },
  },
];

function futureDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function reference(year: number, sequence: number): string {
  return `EH-${year}-${String(sequence).padStart(4, "0")}`;
}

export async function isDemoWorkspaceSeeded(): Promise<boolean> {
  const rows = await query<RowDataPacket[]>(
    "SELECT 1 FROM app_meta WHERE k = ? LIMIT 1",
    [DEMO_WORKSPACE_SEED_KEY],
  );
  return rows.length > 0;
}

/** Adds one clearly labeled, repeat-safe set of records without changing existing data. */
export async function seedDemoWorkspaceRecords(): Promise<boolean> {
  await ensureSchema();
  const connection = await getPool().getConnection();
  let lockAcquired = false;
  let transactionStarted = false;

  try {
    const [lockRows] = await connection.query<RowDataPacket[]>(
      "SELECT GET_LOCK(?, 10) AS acquired",
      [LOCK_NAME],
    );
    if (Number(lockRows[0]?.acquired) !== 1) {
      throw new Error("Could not acquire the demo-data seed lock.");
    }
    lockAcquired = true;

    const [markers] = await connection.query<RowDataPacket[]>(
      "SELECT 1 FROM app_meta WHERE k = ? LIMIT 1",
      [DEMO_WORKSPACE_SEED_KEY],
    );
    if (markers.length > 0) return false;

    await connection.beginTransaction();
    transactionStarted = true;

    const year = new Date().getFullYear();
    let firstSequence = 9001;
    let references: string[] = [];

    while (true) {
      references = scenarios.map((_, index) => reference(year, firstSequence + index));
      const placeholders = references.map(() => "?").join(", ");
      const [existing] = await connection.query<RowDataPacket[]>(
        `SELECT reference FROM enquiries WHERE reference IN (${placeholders})`,
        references,
      );
      if (existing.length === 0) break;
      firstSequence += scenarios.length;
    }

    const now = Date.now();
    for (const [index, scenario] of scenarios.entries()) {
      const contactNumber = String(index + 1).padStart(2, "0");
      const name = `Demo Contact ${contactNumber}`;
      const organisation = `DEMO - Sample Organisation ${contactNumber}`;
      const email = `demo.contact${contactNumber}@demo.invalid`;
      const phone = `+250 000 000 ${String(index + 1).padStart(3, "0")}`;
      const values = {
        fullName: name,
        organisation,
        email,
        phone,
        preferredContact: "Email",
        _demoSeed: "workspace-v1",
        ...scenario.fields,
      };
      const receivedAt = new Date(now - scenario.daysAgo * DAY_MS - 4 * 60 * 60 * 1000);
      const statusAt = new Date(receivedAt.getTime() + 60 * 60 * 1000);
      const history =
        scenario.status === "new"
          ? []
          : [
              {
                at: statusAt.toISOString(),
                from: "new",
                to: scenario.status,
                actor: "Demo data",
              },
            ];
      const updatedAt = scenario.status === "new" ? receivedAt : statusAt;
      const recordReference = references[index];

      await connection.execute(
        `INSERT INTO customers (name, email, phone, organisation, notes)
         VALUES (?, ?, ?, ?, ?)`,
        [name, email, phone, organisation, DEMO_NOTE],
      );
      const [customerRows] = await connection.query<RowDataPacket[]>(
        "SELECT id FROM customers WHERE email = ? LIMIT 1",
        [email],
      );
      const customerId = Number(customerRows[0]?.id);
      if (!customerId) throw new Error(`Could not create demo customer ${email}.`);

      await connection.execute(
        `INSERT INTO enquiries
          (reference, customer_id, service, status, priority, assigned_to, due_at,
           data, notes, history, received_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          recordReference,
          customerId,
          scenario.service,
          scenario.status,
          scenario.priority,
          "",
          null,
          JSON.stringify(values),
          JSON.stringify([]),
          JSON.stringify(history),
          receivedAt,
          updatedAt,
        ],
      );

      if (scenario.clientUpdate) {
        await connection.execute(
          "INSERT INTO enquiry_updates (reference, body, author, created_at) VALUES (?, ?, ?, ?)",
          [recordReference, scenario.clientUpdate, "Demo data", statusAt],
        );
      }
    }

    await connection.execute("INSERT INTO app_meta (k, v) VALUES (?, ?)", [
      DEMO_WORKSPACE_SEED_KEY,
      new Date().toISOString(),
    ]);
    await connection.commit();
    transactionStarted = false;
    return true;
  } catch (error) {
    if (transactionStarted) await connection.rollback();
    throw error;
  } finally {
    try {
      if (lockAcquired) {
        await connection.query("SELECT RELEASE_LOCK(?)", [LOCK_NAME]);
      }
    } finally {
      connection.release();
    }
  }
}
