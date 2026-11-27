import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import type { MenuItem } from "@/components/site-header";
import type { PublicCompanySettings } from "@/lib/company-settings";

export function SiteFooter({
  menu,
  company,
}: {
  menu: MenuItem[];
  company: PublicCompanySettings;
}) {
  return (
    <footer className="ftr on-dark">
      <div className="shell">
        <section className="ftr__cta" aria-labelledby="footer-cta-title">
          <div className="ftr__cta-copy">
            <p className="eyebrow">Next step</p>
            <h2 className="display--sm" id="footer-cta-title">
              Start with the requirement, not a brochure.
            </h2>
          </div>
          <div className="ftr__cta-action">
            <p className="small">
              Explore our service areas and send a request through the relevant service page.
              Platform and account help is available on the contact page.
            </p>
            <div className="ftr__cta-buttons">
              <Link href="/#service-areas" className="btn btn--lime btn--lg">
                Browse services <ArrowRight />
              </Link>
              <a href={`mailto:${company.email}`} className="btn btn--ghost btn--lg">
                Email the office
              </a>
            </div>
          </div>
        </section>

        <div className="ftr__top">
          <div>
            <Link href="/" className="ftr__logo" aria-label={`${company.legalName} — home`}>
              <img
                src="/media/ecohealth-logo.webp"
                alt="EcoHealth and Transport Solutions Ltd"
                width={1280}
                height={626}
              />
            </Link>
            <p className="ftr__tagline">
              Safe People. Healthy Environment. Efficient Transport.
            </p>
            <Link href="/contact" className="btn btn--lime" style={{ marginTop: 24 }}>
              Platform support <ArrowRight />
            </Link>
          </div>

          <div>
            <p className="mono mono--sm ftr__colhead">Service areas</p>
            <ul className="ftr__list">
              {menu.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`}>{s.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mono mono--sm ftr__colhead">Company</p>
            <ul className="ftr__list">
              <li>
                <Link href="/about">About EcoHealth</Link>
              </li>
              <li>
                <Link href="/projects">Projects &amp; experience</Link>
              </li>
              <li>
                <Link href="/training">Training</Link>
              </li>
              <li>
                <Link href="/car-rental">Car rental</Link>
              </li>
              <li>
                <Link href="/insights">Insights</Link>
              </li>
              <li>
                <Link href="/track">Track a request</Link>
              </li>
              <li>
                <Link href="/contact">Contact</Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mono mono--sm ftr__colhead">Enquiries</p>
            <ul className="ftr__list" style={{ fontStyle: "normal" }}>
              <li>{company.addressLine}</li>
              <li>
                <a href={`tel:${company.phone.replace(/\s/g, "")}`}>{company.phone}</a>
              </li>
              <li>
                <a href={`mailto:${company.email}`}>{company.email}</a>
              </li>
            </ul>
            <p
              className="mono mono--sm"
              style={{ color: "#77908a", marginTop: 18, lineHeight: 1.7 }}
            >
              {company.hours}
            </p>
          </div>
        </div>

        <div className="ftr__bottom">
          <span>
            © {new Date().getFullYear()} {company.legalName}
          </span>
          <span>{company.registration}</span>
          <a href={company.website} rel="noreferrer">
            {company.website}
          </a>
          <span style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            <Link href="/contact">Platform support</Link>
            <Link href="/about">Company information</Link>
            <span>Draft content pending owner approval</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
