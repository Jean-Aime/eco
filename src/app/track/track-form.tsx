"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "@/components/icons";
import type { EnquiryStatus } from "@/lib/enquiry-store";

type Tracked = {
  reference: string;
  service: string;
  serviceLabel: string;
  status: EnquiryStatus;
  customerName: string;
  receivedAt: string;
  updatedAt: string;
  history: Array<{ at: string; from: EnquiryStatus; to: EnquiryStatus }>;
  updates: Array<{ at: string; body: string; author: string }>;
};

const STEPS: Array<{ key: EnquiryStatus; label: string }> = [
  { key: "new", label: "Received" },
  { key: "reviewing", label: "Under review" },
  { key: "contacted", label: "Contact made" },
  { key: "quoted", label: "Scope / quote" },
  { key: "awaiting_client", label: "Awaiting response" },
  { key: "in_progress", label: "In progress" },
  { key: "completed", label: "Completed" },
  { key: "won", label: "Accepted" },
];

const LABELS: Record<EnquiryStatus, string> = {
  new: "Received",
  reviewing: "Under review",
  contacted: "Contact made",
  quoted: "Scope / quote issued",
  proposal: "Proposal / quotation",
  awaiting_client: "Awaiting your response",
  accepted: "Accepted",
  in_progress: "In progress",
  completed: "Completed",
  rejected: "Not accepted",
  cancelled: "Cancelled",
  won: "Accepted",
  closed: "Closed",
};

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TrackForm({
  initialReference = "",
  initialEmail = "",
}: {
  initialReference?: string;
  initialEmail?: string;
}) {
  const [reference, setReference] = useState(initialReference);
  const [email, setEmail] = useState(initialEmail);
  const [state, setState] = useState<"idle" | "loading" | "found" | "error">("idle");
  const [message, setMessage] = useState("");
  const [tracked, setTracked] = useState<Tracked | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("loading");
    setMessage("");

    try {
      const response = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, email }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        request?: Tracked;
        error?: string;
      };

      if (!response.ok || !data.request) {
        setTracked(null);
        setState("error");
        setMessage(data.error ?? "The request could not be found.");
        return;
      }

      setTracked(data.request);
      setState("found");
    } catch {
      setTracked(null);
      setState("error");
      setMessage("The lookup could not be completed. Check your connection and try again.");
    }
  }

  const currentIndex = tracked
    ? STEPS.findIndex(
        (step) =>
          step.key === tracked.status ||
          (step.key === "quoted" && tracked.status === "proposal") ||
          (step.key === "won" && tracked.status === "accepted"),
      )
    : -1;

  const events = tracked
    ? [
        ...tracked.updates.map((update) => ({
          at: update.at,
          body: update.body,
          kind: "update" as const,
        })),
        ...tracked.history.map((change) => ({
          at: change.at,
          body: `Status moved to ${LABELS[change.to] ?? change.to}.`,
          kind: "status" as const,
        })),
        {
          at: tracked.receivedAt,
          body: "Request received and logged.",
          kind: "status" as const,
        },
      ].sort((a, b) => b.at.localeCompare(a.at))
    : [];

  return (
    <div className="track">
      <form className="form track__form" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="track-reference">
            Reference number<span className="req" aria-hidden="true">*</span>
          </label>
          <input
            id="track-reference"
            name="reference"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            placeholder="EH-2026-0001"
            autoComplete="off"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="track-email">
            Email address used<span className="req" aria-hidden="true">*</span>
          </label>
          <input
            id="track-email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@organisation.com"
            autoComplete="email"
            required
          />
        </div>

        {state === "error" && message && (
          <div className="form__status form__status--err" role="alert">
            <p className="small" style={{ margin: 0 }}>
              {message}
            </p>
          </div>
        )}

        <div className="form__foot">
          <button type="submit" className="btn btn--lime btn--lg" disabled={state === "loading"}>
            {state === "loading" ? "Looking up…" : "Track request"}
            {state !== "loading" && <ArrowRight />}
          </button>
          <p className="mono mono--sm" style={{ color: "var(--slate-dim)", margin: 0, maxWidth: "34ch" }}>
            For privacy, both the reference and the email address must match the original enquiry.
          </p>
        </div>
      </form>

      {state === "found" && tracked && (
        <section className="track__result" aria-live="polite">
          <header className="track__head">
            <div>
              <p className="mono mono--sm" style={{ color: "var(--green)", margin: 0 }}>
                {tracked.serviceLabel}
              </p>
              <h2 className="h2 track__ref">{tracked.reference}</h2>
              <p className="small dim" style={{ margin: 0 }}>
                {tracked.customerName ? `${tracked.customerName} · ` : ""}
                submitted {formatDate(tracked.receivedAt)}
              </p>
            </div>
            <span className={`track__status track__status--${tracked.status}`}>
              {LABELS[tracked.status]}
            </span>
          </header>

          {tracked.status === "closed" ? (
            <p className="note small dim" style={{ margin: "0 0 18px" }}>
              This request is closed. The record is retained for reference. If you need to reopen
              it, contact the office with the reference above.
            </p>
          ) : (
            <ol className="track__steps">
              {STEPS.map((step, index) => (
                <li
                  key={step.key}
                  className={
                    index < currentIndex
                      ? "is-done"
                      : index === currentIndex
                        ? "is-current"
                        : undefined
                  }
                  aria-current={index === currentIndex ? "step" : undefined}
                >
                  <span className="track__dot" aria-hidden="true" />
                  <span>{step.label}</span>
                </li>
              ))}
            </ol>
          )}

          <div className="track__grid">
            <div>
              <p className="mono mono--sm" style={{ color: "var(--slate-dim)", marginBottom: 10 }}>
                Activity
              </p>
              <div className="track__timeline">
                {events.map((event, index) => (
                  <div className="track__event" key={`${event.at}-${index}`}>
                    <time>{formatDate(event.at)}</time>
                    <span>{event.body}</span>
                  </div>
                ))}
              </div>
            </div>

            <aside className="note">
              <p className="mono mono--sm" style={{ color: "var(--green)", margin: 0 }}>
                Need to add something?
              </p>
              <p className="small dim" style={{ marginTop: 8 }}>
                Reply to the email thread for this request, or call the office and quote{" "}
                <strong>{tracked.reference}</strong>. Anything you add is recorded against the
                same request.
              </p>
              <p className="mono mono--sm" style={{ color: "var(--slate-dim)", marginBottom: 0 }}>
                Last updated {formatDate(tracked.updatedAt)}
              </p>
            </aside>
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 22 }}>
            <Link href="/contact" className="btn btn--dark">
              Contact the office <ArrowRight />
            </Link>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setTracked(null);
                setState("idle");
                setMessage("");
              }}
            >
              Look up another request
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
