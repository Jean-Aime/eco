import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "@/components/icons";
import { RequestModal } from "@/components/request-modal";
import { Reveal } from "@/components/reveal";
import { serviceRequestFields } from "@/content/enquiry-forms";
import { getService, services } from "@/content/services";
import type { EnquiryField } from "@/content/services";
import type { EnquiryValues } from "@/lib/enquiry";
import {
  getPublishedServiceBySlug,
  listPublishedServices,
  type ServiceRecord,
} from "@/lib/catalogue";

type Params = { slug: string };
type RelatedService = Pick<ServiceRecord, "slug" | "name">;

/* The catalogue is managed in administration, so the page reads it per request. */
export const dynamic = "force-dynamic";

function ServiceHero({
  serviceSlug,
  category,
  code,
  name,
  tagline,
  summary,
  imageUrl,
  imageAlt,
  caption,
  requestFields,
  requestInitialValues,
}: {
  serviceSlug: string;
  category: string;
  code?: string;
  name: string;
  tagline?: string;
  summary: string;
  imageUrl: string;
  imageAlt: string;
  caption?: string;
  requestFields: EnquiryField[];
  requestInitialValues: EnquiryValues;
}) {
  return (
    <section className="service-hero" aria-labelledby="service-hero-title">
      <div className="service-hero__inner shell">
        <div className="service-hero__copy">
          <nav className="service-hero__crumbs mono mono--sm" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/#service-areas">Service areas</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{name}</span>
          </nav>

          <p className="service-hero__eyebrow mono mono--sm">
            {category}
            {code ? ` · Service area ${code}` : ""}
          </p>
          <h1 id="service-hero-title" className="service-hero__title display">
            {name}
          </h1>
          {tagline ? <p className="service-hero__tagline">{tagline}</p> : null}
          <p className="service-hero__summary">{summary}</p>
          <div className="service-hero__actions">
            <RequestModal
              serviceSlug={serviceSlug}
              fields={requestFields}
              title={`Enquire about ${name}`}
              note="Tell us what you need and where. Our team will review your request and contact you to confirm scope and next steps."
              triggerLabel="Make an enquiry"
              initialValues={requestInitialValues}
            />
            <Link href="/#service-areas" className="btn btn--ghost btn--lg">
              See other services
            </Link>
          </div>
        </div>

        <figure className="service-hero__visual">
          <img
            className="service-hero__image"
            src={imageUrl}
            alt={imageAlt}
            width={1568}
            height={900}
            fetchPriority="high"
            decoding="async"
          />
          {code ? (
            <span className="service-hero__image-index" aria-label={`Service area ${code}`}>
              <span>AREA</span>
              <b>{code}</b>
            </span>
          ) : null}
          {caption ? (
            <figcaption className="service-hero__caption mono mono--sm">{caption}</figcaption>
          ) : null}
        </figure>
      </div>
    </section>
  );
}

function ServiceDetails({
  name,
  category,
  deliverables,
  audience,
  prepare,
  nextStep,
  responseTime,
  confirmationNote,
  formNote,
  relatedServices,
}: {
  name: string;
  category?: string;
  deliverables: string[];
  audience: string[];
  prepare: ServiceRecord["preparation"];
  nextStep: string;
  responseTime: string;
  confirmationNote: string;
  formNote: string;
  relatedServices: RelatedService[];
}) {
  return (
    <section className="section service-details" aria-label={`${name} service information`}>
      <div className="shell">
        <div className="service-details__grid">
          <div className="service-details__main">
            {deliverables.length > 0 ? (
              <Reveal>
                <section className="service-detail-block">
                  <header className="service-detail-block__heading">
                    <span className="service-detail-block__number">01</span>
                    <h2 className="h3">What this service covers</h2>
                  </header>
                  <ul className="service-deliverable-grid">
                    {deliverables.map((item, index) => (
                      <li className="service-deliverable" key={item}>
                        <span className="service-deliverable__number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>
            ) : null}

            {audience.length > 0 ? (
              <Reveal index={1}>
                <section className="service-detail-block">
                  <header className="service-detail-block__heading">
                    <span className="service-detail-block__number">02</span>
                    <h2 className="h3">Who this is for</h2>
                  </header>
                  <ul className="service-audience-grid">
                    {audience.map((item) => (
                      <li key={item}>
                        <span aria-hidden="true" className="service-audience-grid__check">
                          ✓
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>
            ) : null}

            {prepare.length > 0 ? (
              <Reveal index={2}>
                <section className="service-detail-block">
                  <header className="service-detail-block__heading">
                    <span className="service-detail-block__number">03</span>
                    <h2 className="h3">What to have ready</h2>
                  </header>
                  <ol className="service-prep-grid">
                    {prepare.map((item, index) => (
                      <li className="service-prep-card" key={`${item.label}-${index}`}>
                        <span className="service-prep-card__number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h3 className="h4">{item.label}</h3>
                        <p>{item.body}</p>
                      </li>
                    ))}
                  </ol>
                </section>
              </Reveal>
            ) : null}
          </div>

          <aside className="service-details__aside">
            <div className="service-glance">
              <p className="mono mono--sm service-glance__eyebrow">At a glance</p>
              <dl className="service-glance__list">
                <div>
                  <dt>Service area</dt>
                  <dd>{name}</dd>
                </div>
                {category ? (
                  <div>
                    <dt>Category</dt>
                    <dd>{category}</dd>
                  </div>
                ) : null}
                {nextStep ? (
                  <div>
                    <dt>Next step</dt>
                    <dd>{nextStep}</dd>
                  </div>
                ) : null}
                {responseTime ? (
                  <div>
                    <dt>Response</dt>
                    <dd>{responseTime}</dd>
                  </div>
                ) : null}
                {confirmationNote ? (
                  <div>
                    <dt>Confirmation</dt>
                    <dd>{confirmationNote}</dd>
                  </div>
                ) : null}
              </dl>
              {formNote ? <p className="service-glance__note">{formNote}</p> : null}
            </div>

            {relatedServices.length > 0 ? (
              <div className="service-related">
                <p className="mono mono--sm service-related__heading">Other service areas</p>
                {relatedServices.map((other) => (
                  <Link
                    className="service-related__link"
                    href={`/services/${other.slug}`}
                    key={other.slug}
                  >
                    {other.name}
                    <ArrowRight size={15} />
                  </Link>
                ))}
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </section>
  );
}

function ServiceBenefitsAndFaq({
  name,
  slug,
  benefits,
  faqs,
  requestFields,
  requestInitialValues,
}: {
  name: string;
  slug: string;
  benefits: ServiceRecord["benefits"];
  faqs: ServiceRecord["faqs"];
  requestFields: EnquiryField[];
  requestInitialValues: EnquiryValues;
}) {
  return (
    <>
      {benefits.length > 0 ? (
        <section className="section service-outcomes" aria-labelledby="service-outcomes-title">
          <div className="shell">
            <div className="service-outcomes__intro">
              <p className="eyebrow">04 — Benefits &amp; outcomes</p>
              <h2 className="h2" id="service-outcomes-title">
                A clearer path from requirement to delivery.
              </h2>
              <p className="small dim">
                A well-scoped {name.toLowerCase()} request helps clarify what is needed, what
                constraints matter and what should happen next.
              </p>
            </div>
            <div className="service-outcomes__grid">
              {benefits.map((benefit, index) => (
                <article className="service-outcome-card" key={`${benefit.title}-${index}`}>
                  <span className="service-outcome-card__number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="h4">{benefit.title}</h3>
                  <p>{benefit.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {faqs.length > 0 ? (
        <section
          className="section service-faq"
          aria-labelledby={`service-faq-title-${slug}`}
        >
          <div className="shell service-faq__layout">
            <div className="service-faq__intro">
              <p className="eyebrow">05 — Frequently asked questions</p>
              <h2 className="h2" id={`service-faq-title-${slug}`}>
                Good to know before you enquire.
              </h2>
              <p className="small dim">
                Still have a question? Send the team a note and they can help clarify the next step.
              </p>
              <RequestModal
                serviceSlug={slug}
                fields={requestFields}
                title={`Enquire about ${name}`}
                note="Tell us what you need and where. Our team will review your request and contact you to confirm scope and next steps."
                triggerLabel="Ask our team"
                triggerClassName="link-arrow"
                initialValues={requestInitialValues}
              />
            </div>
            <div className="service-faq__list">
              {faqs.map((faq, index) => (
                <details className="service-faq__item" key={`${faq.question}-${index}`}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

async function CatalogueServicePage({ service }: { service: ServiceRecord }) {
  const relatedServices = (await listPublishedServices())
    .filter((entry) => entry.slug !== service.slug)
    .slice(0, 3);
  const requestFields = getService(service.slug)?.fields ?? serviceRequestFields;
  const requestInitialValues: EnquiryValues = requestFields.some(
    (field) => field.name === "serviceArea",
  )
    ? { serviceArea: service.name }
    : {};

  return (
    <>
      <ServiceHero
        serviceSlug={service.slug}
        category={service.category || "Service area"}
        code={service.code}
        name={service.name}
        tagline={service.tagline}
        summary={service.summary || service.short}
        imageUrl={service.imageUrl || "/media/warehouse.jpg"}
        imageAlt={service.imageAlt}
        caption={service.imageCaption}
        requestFields={requestFields}
        requestInitialValues={requestInitialValues}
      />

      <ServiceDetails
        name={service.name}
        category={service.category || undefined}
        deliverables={service.deliverables}
        audience={service.audience}
        prepare={service.preparation}
        nextStep={service.nextStep}
        responseTime={service.responseTime}
        confirmationNote={service.confirmationNote}
        formNote={service.formNote}
        relatedServices={relatedServices}
      />
      <ServiceBenefitsAndFaq
        name={service.name}
        slug={service.slug}
        benefits={service.benefits}
        faqs={service.faqs}
        requestFields={requestFields}
        requestInitialValues={requestInitialValues}
      />
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  const record = await getPublishedServiceBySlug(slug);

  if (record) {
    const description = (record.summary || record.short || service?.summary || "").slice(0, 158);
    return {
      title: record.name,
      description,
      alternates: { canonical: `/services/${record.slug}` },
      openGraph: {
        title: `${record.name} — EcoHealth & Transport Solutions Ltd`,
        description,
        images: [record.imageUrl || service?.image.src || "/media/warehouse.jpg"],
      },
    };
  }

  if (service) {
    return {
      title: service.name,
      description: service.summary.slice(0, 158),
      alternates: { canonical: `/services/${service.slug}` },
      openGraph: {
        title: `${service.name} — EcoHealth & Transport Solutions Ltd`,
        description: service.summary.slice(0, 158),
        images: [{ url: service.image.src }],
      },
    };
  }

  return { title: "Service not found" };
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const record = await getPublishedServiceBySlug(slug);

  if (!record) notFound();

  return <CatalogueServicePage service={record} />;
}
