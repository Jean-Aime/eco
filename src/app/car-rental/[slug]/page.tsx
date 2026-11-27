import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowRight } from "@/components/icons";
import { RequestModal } from "@/components/request-modal";
import { VehicleImageGallery } from "@/components/vehicle-image-gallery";
import { rentalFields } from "@/content/enquiry-forms";
import { getPublishedVehicleById } from "@/lib/catalogue";
import { vehicleIdFromRouteSlug, vehicleRouteSlug } from "@/lib/vehicle-routes";

type Params = { slug: string };

export const dynamic = "force-dynamic";

async function vehicleFromParams(params: Promise<Params>) {
  const { slug } = await params;
  const id = /^\d+$/.test(slug) ? Number(slug) : vehicleIdFromRouteSlug(slug);
  if (!id || !Number.isSafeInteger(id)) return null;

  const vehicle = await getPublishedVehicleById(id);
  if (!vehicle) return null;

  const canonicalSlug = vehicleRouteSlug(vehicle);
  if (slug !== canonicalSlug) permanentRedirect(`/car-rental/${canonicalSlug}`);
  return vehicle;
}

function rateLabel(rateRwf: number | null) {
  return rateRwf === null
    ? "Rate on request"
    : `RWF ${rateRwf.toLocaleString("en-GB")} per day`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const vehicle = await vehicleFromParams(params);
  if (!vehicle) return { title: "Vehicle not found" };

  const images = [vehicle.imageUrl, ...vehicle.galleryImages].filter(Boolean);
  return {
    title: vehicle.name,
    description: vehicle.summary || `${vehicle.name} available for rental enquiry in Rwanda.`,
    alternates: { canonical: `/car-rental/${vehicleRouteSlug(vehicle)}` },
    openGraph: {
      title: `${vehicle.name} — Car rental`,
      description: vehicle.summary || `View specifications and enquire about ${vehicle.name}.`,
      images: images.length ? images : ["/media/fleet.jpg"],
    },
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const vehicle = await vehicleFromParams(params);
  if (!vehicle) notFound();

  const images = [
    ...new Set([vehicle.imageUrl, ...vehicle.galleryImages].filter(Boolean)),
  ];
  if (images.length === 0) images.push("/media/fleet.jpg");

  const specs = [
    { label: "Body type", value: vehicle.category },
    { label: "Transmission", value: vehicle.transmission },
    { label: "Seats", value: vehicle.seats > 0 ? String(vehicle.seats) : "" },
    { label: "Fuel", value: vehicle.fuel },
  ].filter((spec) => spec.value);

  return (
    <section className="vehicle-detail-page">
      <div className="shell">
        <nav className="vehicle-detail__crumbs mono mono--sm" aria-label="Breadcrumb">
          <Link href="/car-rental">All cars</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{vehicle.name}</span>
        </nav>

        <div className="vehicle-detail__layout">
          <VehicleImageGallery vehicleName={vehicle.name} images={images} />

          <aside className="vehicle-detail__summary">
            <p className="mono mono--sm">
              {vehicle.category || "Vehicle rental"} · Rwanda
            </p>
            <h1>{vehicle.name}</h1>
            <p className="vehicle-detail__rate">{rateLabel(vehicle.rateRwf)}</p>

            <dl className="vehicle-detail__specs">
              {specs.map((spec) => (
                <div key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>

            <p className="vehicle-detail__note">
              Availability and final terms are confirmed by staff. Sending a request does not
              create a reservation.
            </p>
            <RequestModal
              serviceSlug="car-rental"
              fields={rentalFields}
              title={`Request ${vehicle.name}`}
              note="Share your pickup and return dates, times and route. Staff will check availability and terms; this request does not reserve the vehicle."
              triggerLabel="Request this vehicle"
              variant="rental"
              vehicle={{
                name: vehicle.name,
                category: vehicle.category,
                imageUrl: vehicle.imageUrl,
                seats: vehicle.seats,
                rateLabel: rateLabel(vehicle.rateRwf),
              }}
              initialValues={{
                vehicle: vehicle.name,
                vehicleCategory: vehicle.category || "Not sure — advise me",
              }}
            />
          </aside>
        </div>

        <section className="vehicle-detail__about" aria-labelledby="vehicle-about-title">
          <div>
            <p className="eyebrow">Vehicle information</p>
            <h2 className="h2" id="vehicle-about-title">
              About this vehicle
            </h2>
          </div>
          <p>
            {vehicle.summary || "Contact our team to discuss further vehicle details."}
          </p>
        </section>

        {vehicle.features.length > 0 || vehicle.rentalTerms.length > 0 ? (
          <div className="vehicle-detail__details">
            {vehicle.features.length > 0 ? (
              <section aria-labelledby={`vehicle-features-${vehicle.id}`}>
                <p className="eyebrow">Equipment</p>
                <h2 className="h2" id={`vehicle-features-${vehicle.id}`}>
                  Features and amenities
                </h2>
                <ul>
                  {vehicle.features.map((feature, index) => (
                    <li key={`${feature}-${index}`}>{feature}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {vehicle.rentalTerms.length > 0 ? (
              <section aria-labelledby={`vehicle-terms-${vehicle.id}`}>
                <p className="eyebrow">Before you request</p>
                <h2 className="h2" id={`vehicle-terms-${vehicle.id}`}>
                  Rental terms
                </h2>
                <ul>
                  {vehicle.rentalTerms.map((term, index) => (
                    <li key={`${term}-${index}`}>{term}</li>
                  ))}
                </ul>
                <p className="vehicle-detail__terms-note">
                  A request is not a reservation. Availability and final terms are confirmed by
                  the team.
                </p>
              </section>
            ) : null}
          </div>
        ) : null}

        <Link href="/car-rental" className="vehicle-detail__back">
          <ArrowRight aria-hidden="true" />
          Browse all cars
        </Link>
      </div>
    </section>
  );
}
