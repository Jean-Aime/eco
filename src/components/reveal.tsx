"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Scroll-triggered entrance. Falls back to visible when the observer is
 * unavailable, and CSS disables the transition under prefers-reduced-motion.
 */
export function Reveal({
  children,
  index = 0,
  as: Tag = "div",
  className,
}: {
  children: React.ReactNode;
  index?: number;
  as?: "div" | "section" | "li" | "article" | "figure";
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    /* Content already in (or above) the viewport — including a jump to an
       anchor — is shown immediately so nothing can sit invisible. */
    if (node.getBoundingClientRect().top < window.innerHeight) {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={`reveal${shown ? " is-in" : ""}${className ? ` ${className}` : ""}`}
      style={{ "--i": index } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
}
