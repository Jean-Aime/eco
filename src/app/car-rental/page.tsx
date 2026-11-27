import type { Metadata } from "next";
import Link from "next/link";
import { VehicleBrowser } from "@/components/vehicle-browser";
import { listPublishedVehicles } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Car rental",
  description:
    "Vehicle hire for project teams, visitors and field work in Rwanda — with or without a driver. Submit a rental request; availability and terms are confirmed by staff before a reservation exists.",
  alternates: { canonical: "/car-rental" },
};

export default async function CarRentalPage() {
  const vehicles = await listPublishedVehicles();

  return (
    <>
      <section className="vehicle-browser-page">
        <div className="shell">
          <nav className="vehicle-browser-page__crumbs mono mono--sm" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Car rental</span>
          </nav>
          <header className="vehicle-browser-page__intro">
            <p className="mono mono--sm">Vehicle rental · Rwanda</p>
            <h1>Browse cars</h1>
            <p>
              Find a vehicle for project work, visiting colleagues or field travel. Requests are
              checked by our team; submitting one does not create a reservation.
            </p>
          </header>
          <VehicleBrowser vehicles={vehicles} />
        </div>
      </section>

      <section className="section rental-enquiry" id="request">
        <div className="shell">
          <div className="rental-enquiry__grid">
            <div className="rental-enquiry__copy">
              <div className="sect-head__index">
                <span className="sect-head__num">03</span>
                <span className="eyebrow">Choose a vehicle</span>
              </div>
              <h2 className="h2">
                Choose a vehicle, then send your request.
              </h2>
              <p>
                Review the vehicle details and images first. Each vehicle page has a request form
                for that specific vehicle.
              </p>
            </div>

            <aside className="rental-enquiry__panel">
              <p className="mono mono--sm">Request from the vehicle details page</p>
              <ul>
                <li>
                  <span>01</span>
                  <span>Open the details for the vehicle you want</span>
                </li>
                <li>
                  <span>02</span>
                  <span>Review its specifications and available images</span>
                </li>
                <li>
                  <span>03</span>
                  <span>Send your dates, route and other requirements</span>
                </li>
                <li>
                  <span>04</span>
                  <span>Our team will confirm availability and terms</span>
                </li>
              </ul>
              <Link className="btn btn--lime" href="#vehicles">
                Browse vehicles
              </Link>
              <p className="rental-enquiry__note">
                Availability and terms are confirmed by staff before any reservation exists.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
