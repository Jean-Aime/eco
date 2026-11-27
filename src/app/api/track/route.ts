import { NextResponse } from "next/server";
import { serviceLabel } from "@/lib/analytics";
import { rateLimited, trackRequest } from "@/lib/mysql-enquiry-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = 4 * 1024;

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (rateLimited(`track:${ip}`)) {
    return NextResponse.json(
      { error: "Too many lookups. Please wait a few minutes or call the office." },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) {
      return NextResponse.json({ error: "Invalid request." }, { status: 413 });
    }
    payload = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const body = (payload ?? {}) as { reference?: unknown; email?: unknown };
  const reference = typeof body.reference === "string" ? body.reference.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";

  if (!reference || !email) {
    return NextResponse.json(
      { error: "Enter both the reference number and the email address used for the enquiry." },
      { status: 400 },
    );
  }

  try {
    const tracked = await trackRequest(reference, email);
    if (!tracked) {
      return NextResponse.json(
        {
          error:
            "No request matches that reference and email address. Check both and try again, or call the office.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        request: {
          ...tracked,
          serviceLabel: serviceLabel(tracked.service),
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[track] lookup failed", error);
    return NextResponse.json(
      { error: "The request could not be looked up. Please try again shortly." },
      { status: 500 },
    );
  }
}
