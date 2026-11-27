"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Close } from "@/components/icons";

const topics = [
  {
    question: "Are the project examples real?",
    answer:
      "Entries marked illustrative are fictional examples, not completed EcoHealth work. Client projects are published only after verification and written approval.",
  },
  {
    question: "How do I ask about a service?",
    answer:
      "Open the relevant service page or send your requirement through the contact page. The team can review the scope and feasibility.",
  },
];

export function FloatingQuickHelp() {
  const [open, setOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);

  return (
    <div className="quick-help">
      {open ? (
        <section
          className="quick-help__panel"
          id="quick-help-panel"
          role="dialog"
          aria-labelledby="quick-help-title"
        >
          <div className="quick-help__header">
            <div>
              <p className="mono mono--sm">EcoHealth support</p>
              <h2 id="quick-help-title">Quick help</h2>
            </div>
            <button
              className="quick-help__close"
              type="button"
              aria-label="Close quick help"
              onClick={() => setOpen(false)}
            >
              <Close />
            </button>
          </div>
          <p className="quick-help__intro">
            Choose a topic for a quick answer. This is a self-service helper, not a live chat.
          </p>
          <div className="quick-help__topics">
            {topics.map((topic, index) => (
              <button
                className="quick-help__topic"
                type="button"
                key={topic.question}
                aria-pressed={selectedTopic === index}
                onClick={() => setSelectedTopic(index)}
              >
                {topic.question}
              </button>
            ))}
          </div>
          {selectedTopic !== null ? (
            <p className="quick-help__answer" aria-live="polite">
              {topics[selectedTopic].answer}
            </p>
          ) : null}
          <Link className="quick-help__contact" href="/contact">
            Contact the team <ArrowRight />
          </Link>
        </section>
      ) : null}

      <button
        className="quick-help__toggle"
        type="button"
        aria-expanded={open}
        aria-controls={open ? "quick-help-panel" : undefined}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2 1-4.5A7.5 7.5 0 1 1 20 11.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M8 11.5h8M8 14.5h5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span>{open ? "Close help" : "Quick help"}</span>
      </button>
    </div>
  );
}
