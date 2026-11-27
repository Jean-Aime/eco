import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { listPublishedServices } from "@/lib/catalogue";

export default async function NotFound() {
  const services = await listPublishedServices();

  return (
    <section className="section">
      <div className="shell">
        <div className="cols">
          <div className="g-c">
            <p className="mono mono--sm" style={{ color: "var(--green)" }}>
              Error 404
            </p>
            <h1 className="display page-head__title" style={{ marginTop: 18 }}>
              This page does not exist.
            </h1>
            <p className="lede" style={{ marginTop: 20 }}>
              The address may have changed, or the link that brought you here may be out of date.
              The service areas below are a good place to restart.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 28 }}>
              <Link href="/" className="btn btn--dark">
                Return to homepage <ArrowRight />
              </Link>
              <Link href="/contact" className="btn btn--ghost">
                Make an enquiry
              </Link>
            </div>
          </div>
          <div className="g-d">
            <p className="mono mono--sm" style={{ color: "var(--slate-dim)", marginBottom: 10 }}>
              Service areas
            </p>
            {services.map((service) => (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                className="small"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "11px 16px",
                  borderRadius: 12,
                  background: "var(--card)",
                  marginBottom: 6,
                  color: "var(--slate)",
                }}
              >
                {service.name}
                <span className="mono mono--sm" style={{ color: "var(--slate-dim)" }}>
                  {service.code}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
