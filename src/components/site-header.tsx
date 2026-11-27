"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/brand-mark";
import { ArrowRight, Caret, Close } from "@/components/icons";
import { nav } from "@/content/site";
import type { PublicCompanySettings } from "@/lib/company-settings";

export type MenuItem = { code: string; slug: string; label: string };

export function SiteHeader({
  menu,
  company,
}: {
  menu: MenuItem[];
  company: PublicCompanySettings;
}) {
  const pathname = usePathname();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const servicesRef = useRef<HTMLDivElement | null>(null);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => setServicesOpen(false), 140);
  }, [cancelClose]);

  /* Close every layer when the route changes. */
  useEffect(() => {
    setServicesOpen(false);
    setMobileOpen(false);
    setMobileServices(false);
  }, [pathname]);

  /* Lock background scrolling while the mobile menu is open. */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  /* Escape closes the topmost layer; outside clicks dismiss the mega panel. */
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (mobileOpen) setMobileOpen(false);
      else setServicesOpen(false);
    }
    function onPointer(event: MouseEvent) {
      if (!servicesRef.current) return;
      if (!servicesRef.current.contains(event.target as Node)) setServicesOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <div className="utility">
          <div className="shell utility__inner">
            <p style={{ margin: 0 }}>
              {company.addressLine}
            </p>
            <p style={{ margin: 0 }}>
              {company.hours}
              <span className="utility__dot">/</span>
              <Link href="/track" className="utility__track">
                Track a request
              </Link>
              <span className="utility__dot">/</span>
              <Link href="/contact">Speak to the team</Link>
            </p>
          </div>
      </div>

      <header className="hdr">
        <div className="shell hdr__inner">
          <Link href="/" className="brand" aria-label={`${company.legalName} — home`}>
            <BrandMark className="brand__mark" />
            <span className="brand__type">
              <span className="brand__name">
                Eco<span className="brand__name-accent">Health</span>
              </span>
              <span className="brand__sub">And Transport Solutions Ltd</span>
            </span>
          </Link>

          <nav className="nav" aria-label="Primary">
            {nav.map((item) =>
              item.href === "/services" ? (
                <div
                  className="nav__item"
                  key={item.href}
                  ref={servicesRef}
                  onMouseEnter={() => {
                    cancelClose();
                    setServicesOpen(true);
                  }}
                  onMouseLeave={scheduleClose}
                >
                  <button
                    type="button"
                    className="nav__link"
                    aria-expanded={servicesOpen}
                    aria-controls="services-panel"
                    data-active={isActive("/services") ? "true" : undefined}
                    onClick={() => setServicesOpen(true)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setServicesOpen(true);
                      }
                    }}
                  >
                    {item.label}
                    <Caret className="nav__caret" />
                  </button>

                  {servicesOpen && (
                    <div
                      className="mega"
                      id="services-panel"
                      onFocus={() => cancelClose()}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                          setServicesOpen(false);
                        }
                      }}
                    >
                      <div className="shell mega__grid">
                        <ServiceColumn items={menu.slice(0, 3)} title="Safety & environment" />
                        <ServiceColumn items={menu.slice(3, 6)} title="Operations" />
                        <ServiceColumn items={menu.slice(6)} title="Technical & waste" />
                        <div className="mega__promo on-dark">
                          <p className="mono mono--sm" style={{ color: "#8b9d98" }}>
                            Not sure where to start?
                          </p>
                          <div>
                            <p style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", lineHeight: 1.25 }}>
                              Describe the requirement. We will tell you which service area it belongs to.
                            </p>
                            <Link
                              href="/#service-areas"
                              className="link-arrow"
                              style={{ marginTop: 18, display: "inline-flex", color: "var(--lime)" }}
                            >
                              Browse service areas <ArrowRight />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className="nav__link"
                  data-active={isActive(item.href) ? "true" : undefined}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="hdr__cta">
            <Link href="/#service-areas" className="btn btn--dark">
              Explore services <ArrowRight />
            </Link>
            <button
              type="button"
              className="burger"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <span />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mnav" role="dialog" aria-modal="true" aria-label="Site menu">
          <div className="mnav__top">
            <span className="mono" style={{ color: "#8b9d98" }}>
              Menu
            </span>
            <button
              type="button"
              className="close-x"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
            >
              <Close />
            </button>
          </div>

          <ul className="mnav__list">
            {nav.map((item, i) =>
              item.href === "/services" ? (
                <li key={item.href}>
                  <button
                    type="button"
                    className="mnav__link"
                    style={{ "--i": i } as React.CSSProperties}
                    aria-expanded={mobileServices}
                    onClick={() => setMobileServices((v) => !v)}
                  >
                    <span className="mono mono--sm" style={{ color: "var(--lime)" }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </button>
                  {mobileServices && (
                    <ul className="mnav__sub">
                      {menu.map((s) => (
                        <li key={s.slug}>
                          <Link href={`/services/${s.slug}`}>{s.label}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={item.href}>
                  <Link href={item.href} className="mnav__link" style={{ "--i": i } as React.CSSProperties}>
                    <span className="mono mono--sm" style={{ color: "var(--lime)" }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </Link>
                </li>
              ),
            )}
            <li>
              <Link
                href="/track"
                className="mnav__link"
                style={{ "--i": nav.length } as React.CSSProperties}
              >
                <span className="mono mono--sm" style={{ color: "var(--lime)" }}>
                  {String(nav.length + 1).padStart(2, "0")}
                </span>
                Track a request
              </Link>
            </li>
          </ul>

          <div className="mnav__foot">
            <Link href="/#service-areas" className="btn btn--lime btn--lg">
              Explore services <ArrowRight />
            </Link>
            <p className="mono mono--sm" style={{ color: "#8b9d98", margin: 0 }}>
              {company.addressLine}
            </p>
          </div>
        </div>
      )}
    </>
  );
}

function ServiceColumn({
  items,
  title,
}: {
  items: MenuItem[];
  title: string;
}) {
  return (
    <div className="mega__col">
      <p className="mono mono--sm" style={{ color: "var(--slate-dim)", marginBottom: 10 }}>
        {title}
      </p>
      {items.map((item) => (
        <Link key={item.slug} href={`/services/${item.slug}`} className="mega__item">
          <span className="mega__num">{item.code}</span>
          {item.label}
        </Link>
      ))}
    </div>
  );
}
