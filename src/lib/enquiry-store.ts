import type { EnquiryValues } from "@/lib/enquiry";

/**
 * Domain model for a service request.
 *
 * A submitted enquiry and an internal request are the same record: it moves
 * through the pipeline below from the moment it is received until it is closed.
 * Storage lives in `mysql-enquiry-store.ts`; this module holds only the shapes
 * and vocabulary so client components can import them safely.
 */

export const ENQUIRY_STATUSES = [
  "new",
  "reviewing",
  "contacted",
  "quoted",
  "proposal",
  "awaiting_client",
  "accepted",
  "in_progress",
  "completed",
  "rejected",
  "cancelled",
  "won",
  "closed",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_PRIORITIES = ["normal", "high", "urgent"] as const;

export type EnquiryPriority = (typeof ENQUIRY_PRIORITIES)[number];

export type EnquiryNote = {
  at: string;
  body: string;
  actor: string;
  channel?: "telephone" | "email" | "office" | "meeting" | "other";
};

export type StatusChange = {
  at: string;
  from: EnquiryStatus;
  to: EnquiryStatus;
  actor: string;
};

/** A message written for the client to read on the tracking page. */
export type CustomerUpdate = {
  at: string;
  body: string;
  author: string;
};

export type StoredEnquiry = {
  id: number;
  reference: string;
  customerId: number | null;
  receivedAt: string;
  service: string;
  status: EnquiryStatus;
  priority: EnquiryPriority;
  assignedTo: string;
  dueAt: string | null;
  values: EnquiryValues;
  notes: EnquiryNote[];
  history: StatusChange[];
  updates: CustomerUpdate[];
  updatedAt: string;
};

export const STATUS_DESCRIPTIONS: Record<EnquiryStatus, string> = {
  new: "Received and waiting to be reviewed.",
  reviewing: "Being reviewed by the team responsible for this service area.",
  contacted: "We have contacted you and are awaiting your response or information.",
  quoted: "A written scope or quotation has been prepared for you.",
  proposal: "A formal proposal or quotation is under preparation or review.",
  awaiting_client: "Waiting for an approved scope, acceptance or response from the client.",
  accepted: "The client has accepted the scope or proposal.",
  in_progress: "The agreed work or engagement is currently being delivered.",
  completed: "The agreed work or engagement has been completed.",
  rejected: "The enquiry was not accepted or the requirement is not suitable.",
  cancelled: "The enquiry or engagement was cancelled.",
  won: "Accepted — the work, delivery or engagement has been agreed.",
  closed: "Closed. The record is retained for reference.",
};
