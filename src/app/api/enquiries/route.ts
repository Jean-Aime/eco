import { NextResponse } from "next/server";
import { services } from "@/content/services";
import { formSchemas, serviceRequestFields } from "@/content/enquiry-forms";
import { allFields, validateValues, type EnquiryValues } from "@/lib/enquiry";
import { getPublishedServiceBySlug } from "@/lib/catalogue";
import { rateLimited, saveEnquiry } from "@/lib/mysql-enquiry-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = 64 * 1024;

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later or call the office." },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) {
      return NextResponse.json({ error: "Submission too large." }, { status: 413 });
    }
    payload = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof payload !== "object" || payload === null) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const body = payload as {
    service?: unknown;
    values?: unknown;
    consent?: unknown;
    website?: unknown;
  };

  /* Honeypot: a filled hidden field means a bot. Answer as if accepted. */
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ reference: "EH-RECEIVED", receivedAt: new Date().toISOString() }, { status: 201 });
  }

  const slug = typeof body.service === "string" ? body.service : "";
  const sourceService = services.find((service) => service.slug === slug);
  const predefinedFields = formSchemas[slug];
  let publishedService: Awaited<ReturnType<typeof getPublishedServiceBySlug>> = null;
  try {
    publishedService = await getPublishedServiceBySlug(slug);
  } catch (error) {
    console.error("[enquiry] service lookup failed", error);
    return NextResponse.json(
      { error: "The service catalogue could not be checked. Please try again shortly." },
      { status: 503 },
    );
  }

  if (sourceService && !publishedService) {
    return NextResponse.json({ error: "This service area is not currently available." }, { status: 400 });
  }

  const serviceFields = sourceService?.fields
    ?? predefinedFields
    ?? (publishedService ? serviceRequestFields : undefined);
  if (!serviceFields) {
    return NextResponse.json({ error: "Unknown service area." }, { status: 400 });
  }

  if (body.consent !== true) {
    return NextResponse.json(
      { error: "Consent is required before an enquiry can be submitted." },
      { status: 400 },
    );
  }

  const rawValues = (typeof body.values === "object" && body.values !== null
    ? body.values
    : {}) as Record<string, unknown>;

  const fields = allFields(serviceFields);
  const values: EnquiryValues = {};
  for (const field of fields) {
    const value = rawValues[field.name];
    values[field.name] = typeof value === "string" ? value.trim() : "";
  }

  const errors = validateValues(fields, values);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  try {
    const reference = await saveEnquiry({ service: slug, values });
    return NextResponse.json(
      { reference, receivedAt: new Date().toISOString() },
      { status: 201 },
    );
  } catch (error) {
    console.error("[enquiry] failed to persist submission", error);
    return NextResponse.json(
      {
        error:
          "The enquiry could not be saved. Please email the office directly so nothing is lost.",
      },
      { status: 500 },
    );
  }
}
