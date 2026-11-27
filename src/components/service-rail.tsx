"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, ArrowUpRight } from "@/components/icons";

type ServiceRailItem = {
  code: string;
  slug: string;
  name: string;
  short: string;
  imageUrl: string;
  imageAlt: string;
};

const SETS = 3;
const DRIFT_PX_PER_SECOND = 7;
const EASE = 6;

export function ServiceRail({ services }: { services: ServiceRailItem[] }) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const stepRef = useRef<(direction: 1 | -1) => void>(() => {});

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let hovered = false;
    let dragging = false;
    let current = 0;
    let target = 0;
    let ready = false;

    const period = () => el.scrollWidth / SETS;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;

      const p = period();
      if (!p) return;

      // Start on the middle set, and retry until layout is measurable.
      if (!ready) {
        current = target = p;
        el.scrollLeft = p;
        ready = true;
        return;
      }

      if (dragging) return;

      if (!reduce.matches && !hovered) target += DRIFT_PX_PER_SECOND * dt;

      current += (target - current) * Math.min(1, dt * EASE);
      if (Math.abs(target - current) < 0.01) current = target;

      if (current >= p * 2) {
        current -= p;
        target -= p;
      } else if (current < p) {
        current += p;
        target += p;
      }

      if (Math.abs(el.scrollLeft - current) > 0.01) el.scrollLeft = current;
    };

    stepRef.current = (direction) => {
      const p = period();
      if (!p) return;
      const card = el.querySelector<HTMLElement>(".svc-card");
      const set = el.querySelector<HTMLElement>(".svc-rail__set");
      const gap = set ? parseFloat(getComputedStyle(set).columnGap) || 0 : 0;
      const amount = card ? card.offsetWidth + gap : p / 4;
      target += direction * amount;
    };

    const onScroll = () => {
      if (dragging || Math.abs(el.scrollLeft - current) < 2) return;
      current = target = el.scrollLeft;
    };
    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    const onTouchStart = () => {
      dragging = true;
    };
    const onTouchEnd = () => {
      dragging = false;
      current = target = el.scrollLeft;
    };

    frame = requestAnimationFrame(tick);

    // Hovering the arrows pauses the drift too, so a manual step is clean.
    const host = el.parentElement ?? el;

    el.addEventListener("scroll", onScroll, { passive: true });
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("focusin", onEnter);
    host.addEventListener("focusout", onLeave);
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("focusin", onEnter);
      host.removeEventListener("focusout", onLeave);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, []);

  return (
    <div className="svc-rail">
      <div className="svc-rail__scroll" ref={scrollRef}>
        <div className="svc-rail__track">
          {Array.from({ length: SETS }, (_, pass) => (
            <div
              className="svc-rail__set"
              key={pass}
              aria-hidden={pass === 1 ? undefined : true}
            >
              {services.map((service) => (
                  <Link
                    key={`${pass}-${service.slug}`}
                    href={`/services/${service.slug}`}
                    className="svc-card"
                    tabIndex={pass === 1 ? undefined : -1}
                  >
                    <figure className="svc-card__figure">
                      <img
                        src={service.imageUrl}
                        alt={service.imageAlt}
                        width={1248}
                        height={832}
                        loading="lazy"
                      />
                      <span className="svc-card__code mono mono--sm">{service.code}</span>
                    </figure>
                    <h3 className="svc-card__name">{service.name}</h3>
                    <p className="svc-card__desc">{service.short}</p>
                    <span className="svc-card__more">
                      Enquire <ArrowUpRight size={14} />
                    </span>
                  </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="svc-rail__nav">
        <button
          type="button"
          className="svc-rail__btn svc-rail__btn--prev"
          aria-label="Previous service areas"
          onClick={() => stepRef.current(-1)}
        >
          <ArrowRight />
        </button>
        <button
          type="button"
          className="svc-rail__btn"
          aria-label="Next service areas"
          onClick={() => stepRef.current(1)}
        >
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
