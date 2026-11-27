# EcoHealth & Transport Solutions Ltd — platform brief

Working document for the digital platform. It records the architecture that has been
built, the journeys it supports, what remains, and — most importantly — the company
information that cannot be invented and must come from the owner.

**Milestone status: one complete — design system, public corporate site, and the enquiry
pipeline.** The administration portal, learner system and rental management are
specified below but not yet built.

---

## 1. Environment and stack decision

The workspace is `C:\xampp\htdocs\Eco` — an empty XAMPP webroot. PHP was not available
as a CLI in this environment (so a PHP application could not be built, run or tested
here), while Node 26 and npm are present.

| Decision | Choice | Reason |
| --- | --- | --- |
| Framework | Next.js 15.5.29 (App Router), React 19, TypeScript strict | Server-rendered pages, typed data contracts, one codebase for public site + admin + API |
| Styling | Hand-written CSS design system (`src/app/globals.css`) | Full control of composition; no utility-class drift or template look |
| Fonts | Newsreader (display), Archivo (body), IBM Plex Mono (labels) via `next/font` | Self-hosted, no third-party request at runtime, no layout shift |
| Enquiry storage | File-backed store (`var/enquiries/`) behind `src/lib/enquiry-store.ts` | Zero dependencies, inspectable, and a single seam to swap for the database |
| Runtime image | Node (not static export) | Required for server-side validation and, later, authentication |

`next@15.5.4` was initially pinned and flagged as vulnerable (CVE-2025-66478); it was
upgraded to the patched 15.5.29 before any code was written.

**If PHP/MySQL hosting is a hard requirement for deployment**, that changes the target,
not the design: the presentation layer and content model port cleanly, but the server
layer would be rewritten in PHP. This should be decided before the administration
portal is built.

---

## 2. Design system

### Colour tokens

| Token | Value | Use |
| --- | --- | --- |
| `--navy` / `--ink` | `#021636` | Sampled from the logo; dark sections and primary text |
| `--green-bright` | `#17A506` | Logo green — primary fills, CTA, section indices |
| `--green` | `#0E7A04` | Text-safe green for labels and icons (5.5:1 on white) |
| `--green-lime` | `#47C102` | Leaf highlight, hover state |
| `--green-deep` | `#064D03` | Deep leaf tone, dark green sections |
| `--blue` | `#0137AB` | Swoosh blue, restrained accent |
| `--lime` | `#6FD83A` | Accent on dark surfaces |
| `--paper` / `--paper-2` | `#FFFFFF` / `#F2F7F4` | White base, soft green-tinted section wash |
| `--slate` | `#566A78` | Secondary text (≈5.5:1 on white) |

Every value is sampled from the supplied logo file (navy `#021636`, green `#17A506`,
blue `#0137AB`, deep green `#064D03`). Contrast was checked: the brand green is used as
a **fill with navy type** (5.5:1) or as a large graphic accent — never as small white text
on green (which would be 3.3:1).

Dark surfaces re-map the line/text tokens through the `.on-dark` class, so nested
components adapt without variant classes.

### Typography

- Display: Newsreader, weight 400, tracking −0.022 to −0.032em, `text-wrap: balance`.
  Italic is reserved for emphasis inside statements — it is a signature, not decoration.
- Body: Archivo 17px / 1.65, measure capped at 54–62ch.
- Labels: IBM Plex Mono 10–11px, uppercase, 0.15–0.20em tracking. Used for section
  numerals, field labels, captions and metadata only.
- Scale is fluid via `clamp()`; no font is smaller than 10px and headings never exceed
  4.9rem.

### Grid and rhythm

12-column grid, `--gutter` of 20→76px, max width 1520px. Sections run 58→116px vertical
padding. Composition rules: **no hairline rules and no sharp boxes.** Hierarchy comes
from soft rounded surfaces (10–36px radii, pill buttons, circular indices), generous
spacing, asymmetric splits (7/5 or 6/6 with offsets) and alternating white / tinted /
dark bands. Elevation is a soft shadow only; there are no borders used as separators and
no glassmorphism. The hero is a single rounded plate inset from the gutter.

### Motion

- Scroll entrances: `IntersectionObserver` adds `.is-in`; 22px rise, 0.95s,
  85ms stagger via `--i`. Fires once, then disconnects.
- Micro-interaction: 1px rule grows across service rows; arrow translates 3–4px.
- Header mega-panel and mobile menu use a 340ms entrance.
- Everything above is disabled under `prefers-reduced-motion: reduce`, including smooth
  scrolling and page transitions.

---

## 3. Information architecture (built)

```
/                       Home — hero, positioning, service index, integrated-practice
                        feature, engagement commitments, training, movement, capability, CTA
/about                  Company profile, mission, vision, values, approach, coverage
/services               Overview + how an enquiry works
/services/[slug]        ×8 service pages (data-driven from src/content/services.ts)
/projects               Capability-led experience page + publication policy
/training               Programme, delivery formats, registration journey, certification,
                        corporate training request form
/car-rental             Rental proposition, request-not-reservation model, request form
/insights               Editorial index
/insights/[slug]        ×3 draft practice notes
/contact                Contact details, general enquiry form, data-handling note
/api/enquiries          POST — validate, persist, return reference
/sitemap.xml /robots.txt /icon.svg /not-found
```

Navigation is a single primary bar with a services mega-panel (desktop) and a
full-screen numbered menu (mobile). Every item resolves to a real page — there are no
placeholder links.

---

## 4. Customer journeys implemented

### Service enquiry (all eight areas)

1. Discover the area from the mega-panel, homepage index or footer.
2. Read the service page: what it covers, who it is for, what to prepare.
3. Select **Request this service** → jumps to the service-specific form.
4. Complete contact details + service-specific requirement fields.
5. Client and server both validate; the server re-validates every field.
6. Record persisted to `var/enquiries/EH-YYYY-NNNN.json` + append-only `index.jsonl`.
7. Confirmation shows the reference, the internal review step, and what happens next.
8. Staff review, contact the client, and update status (administration — pending).

Service-specific fields follow the brief's proposals and remain **subject to owner
approval**: transport (requirement, pickup, destination, timing, cargo/passengers,
handling), PPE (equipment, quantity, specification, delivery point, date), rigging
(operation, load, lifting points, location, date, constraints, documents), EHS
(organisation, industry, requirement, site, consultation arrangement, timeline).

### Rental request

Category, driver requirement, pickup, usage, dates and optional times, passengers, requests.
The page states repeatedly and explicitly that a request is **not** a reservation, and that
availability and rate are confirmed in writing before a reservation exists.
The date calendar collects preferred dates only; it does not display live availability, take
payment or reserve a vehicle.

### Corporate training request

Participants, delivery format, dates, location, requirements, additional needs. Framed
as a proposal process, not a booking.

### Course enquiry

Course, number of learners, preferred dates and delivery format, plus additional information.
This is a non-binding request; staff review availability and confirm the next step.

### Platform support

Support topic, issue description and optional request reference. This form is for account,
platform, accessibility and request-follow-up help; service, training and rental requests
use their own contextual forms.

---

## 5. Data model (for the next milestones)

The file store is a deliberate placeholder. The relational schema below is what the
public journeys already imply; it should be created in one migration set when the
administration portal starts.

| Table | Key columns | Notes |
| --- | --- | --- |
| `profiles` | `id` (= auth user), `full_name`, `phone`, `created_at` | One row per authenticated person |
| `roles` | `id`, `key`, `label` | `admin`, `editor`, `training_coordinator`, `rental_officer`, `learner` |
| `user_roles` | `user_id`, `role_id` | Many-to-many; default is least privilege (learner/none) |
| `enquiries` | `id`, `reference` unique, `service_slug`, `status`, `assigned_to`, `values` jsonb, `created_at` | status: new → under_review → contacted → quoted → awaiting_client → accepted → completed / closed |
| `enquiry_notes` | `id`, `enquiry_id`, `author_id`, `body`, `created_at` | Internal only |
| `enquiry_events` | `id`, `enquiry_id`, `from_status`, `to_status`, `actor_id`, `created_at` | Audit trail |
| `services` | `id`, `slug` unique, `code`, `name`, `content` jsonb, `published` | Content currently lives in TypeScript; migrates here for editing |
| `articles` | `id`, `slug` unique, `title`, `standfirst`, `category`, `body` jsonb, `author_id`, `published_at`, `status` | Draft → in_review → published |
| `case_studies` | `id`, `slug`, `client_name`, `sector`, `scope`, `outcome`, `approved_by`, `published` | Publication blocked until approval recorded |
| `vehicles` | `id`, `name`, `category`, `capacity`, `specs` jsonb, `rate`, `rate_on_request`, `status` | Status: available / on_hire / maintenance |
| `rental_requests` | `id`, `reference`, `vehicle_id` nullable, `category`, `driver_required`, `pickup_date`, `return_date`, `status` | `requested` ≠ `reserved`; separate `reservations` table later |
| `training_categories` | `id`, `slug`, `name` | |
| `courses` | `id`, `slug`, `category_id`, `title`, `objectives`, `audience`, `prerequisites`, `duration`, `formats[]`, `price`, `price_on_request`, `published` | |
| `trainers` | `id`, `name`, `profile`, `published` | Only with owner approval |
| `sessions` | `id`, `course_id`, `start`, `end`, `location`, `format`, `capacity`, `trainer_id`, `status` | |
| `registrations` | `id`, `session_id`, `learner_id`, `status`, `created_at` | requested → confirmed / waitlisted / declined |
| `corporate_requests` | `id`, `reference`, `organisation`, `contact`, `participants`, `requirements`, `status` | |
| `participants` | `id`, `corporate_request_id`, `full_name`, `email` | Group lists |
| `attendance` | `id`, `registration_id`, `session_id`, `present`, `recorded_by` | |
| `assessments` | `id`, `course_id`, `title`, `pass_mark`, `config` jsonb | |
| `assessment_results` | `id`, `assessment_id`, `learner_id`, `score`, `outcome` | |
| `materials` | `id`, `course_id`, `storage_path`, `visibility` | Private bucket; signed URLs only |
| `progress` | `id`, `learner_id`, `course_id`, `percent`, `updated_at` | |
| `certificates` | `id`, `reference` unique, `learner_id`, `course_id`, `issued_at`, `issued_by`, `revoked_at`, `revoked_reason` | Public verification by reference only |
| `payments` | `id`, `reference`, `subject_type`, `subject_id`, `amount`, `currency`, `method`, `status`, `recorded_by` | `manual` now; gateway later |
| `notifications` | `id`, `user_id`, `type`, `payload`, `read_at` | |
| `audit_log` | `id`, `actor_id`, `action`, `entity`, `entity_id`, `before` jsonb, `after` jsonb, `created_at` | Append-only |
| `company_settings` | `key` unique, `value` jsonb, `verified_at` | Address, phone, email, hours, registration |

**Access rules to enforce at database level, not in the UI:** learners may read only
their own `registrations`, `progress`, `assessment_results` and `certificates`;
enquiries and notes are staff-only; materials are served through short-lived signed
URLs; every administrative write is checked against a role and written to `audit_log`.
No service-role key may ever reach the browser bundle.

---

## 6. Owner information still required

These are the gaps that were handled as visible placeholders rather than guesswork.

**Blocking publication**
1. Street address, plot number, P.O. Box for Kicukiro — currently `Kicukiro, Kigali, Rwanda`.
2. Telephone number and email address — currently placeholders (`+250 000 000 000`, `info@ecohealth.rw`).
3. Company registration / TIN to display in the footer.
4. A vector version of the logo (SVG/PDF/AI) for large-format and high-DPI use. The site
   currently uses the supplied WebP, with the emblem cropped to PNG for the header.
5. Approval of mission, vision and value statements (written as drafts).

**Blocking the business systems**
6. Which services generate the most business, and who receives and follows up each enquiry.
7. Whether EcoHealth owns vehicles, arranges transport, or both — and the actual fleet list,
   photographs, capacity and rates.
8. Which courses are offered, who delivers them, what certificates are issued, and whether
   any external accreditation applies.
9. Payment terms: deposits, full payment, invoices, negotiated fees.
10. Whether quotations, proposals, contracts and reports are issued as standard, and who signs them.

**Needed before experience content can be published**
11. Approved case studies with client consent, scope and outcomes.
12. Director names, roles and approved biographies.
13. An approved company profile PDF for download.
14. Approval of the three draft insight articles.

---

## 7. What is verified working

| Check | Result |
| --- | --- |
| `tsc --noEmit` (strict) | Pass, no errors |
| `next build` | Pass — 25 routes, static generation for all 8 services and 3 articles |
| All 22 GET routes (incl. sitemap, robots, 404) | Correct status codes |
| Enquiry: invalid payload | `422` with per-field messages |
| Enquiry: unknown service / missing consent | `400` |
| Enquiry: valid payload | `201`, reference `EH-2026-0001`, record written to disk |
| Enquiry: honeypot, size cap, per-IP rate limit | Implemented in the route |
| Visual review at 1440px and ~880px | Homepage, service index, 404 and footer inspected in the browser |

**Not yet verified:** the pages have not been visually reviewed in a browser at any
breakpoint. The layout is verified only by compilation and markup, so the first review
should check the hero, the service index rows, the mega-panel and the form at mobile,
tablet and desktop widths.

---

## 8. Next milestones

1. **Administration portal** — authentication, roles, enquiry queue with statuses, notes,
   assignment and audit history; content editing for services and articles.
2. **Database migration** — move `enquiries` and `articles` into the relational schema in
   §5 with constraints and row-level access rules; keep the file store only for local dev.
3. **Training system** — catalogue, sessions, registrations, learner dashboard,
   attendance, assessments, certificate issuance and public verification.
4. **Rental management** — vehicle records with photographs, availability, reservations,
   and the separation of `requested` from `reserved`.
5. **Notifications and email** — transactional confirmation to the enquirer and an
   internal alert to the responsible staff member (needs an email provider and a verified
   sending domain).
6. **Payments** — manual invoice records first; a gateway only once the full flow is
   implemented and tested. No simulated success states anywhere.
7. **Editorial search and filtering**, sitemap automation, and image optimisation with a
   real photography set.

---

## Milestone 3 — hero, imagery, footer, administration portal (26 Nov 2026)

### Public site
- Hero rebuilt as a full-bleed light gradient band (white → pale green), copy left and a rounded
  4:3 photograph right. "New" pill, headline split green/dark, four-point checklist with circular
  ticks, green primary CTA plus a quiet secondary, and a location/office-hours line. The existing
  brand hero image (`/media/hero-yard.jpg`) is retained.
- Footer now runs edge to edge with a straight top edge: radius and side margins removed.
- New placeholder photography (1248×832): `kigali-hills`, `site-crane`, `warehouse`,
  `briefing-table`, `road-hills`. Placed on Projects (the three environment cards), Training
  (corporate section), the Insights featured note, and every article page (category-mapped hero at
  21:9).

### Administration
- `/admin` portal using the same design vocabulary as the public site (`src/app/admin/admin.css`).
- Access: single password from `ADMIN_PASSWORD` in `.env.local`; the `eh_admin` cookie holds a
  SHA-256 token (HTTP-only, 8 hours). Rotating the password ends every session.
  **This must be replaced by per-person accounts and roles before the portal is exposed publicly.**
- Routes: `/admin` (dashboard), `/admin/enquiries` (filter + search), `/admin/enquiries/[reference]`
  (status workflow, internal notes, audit timeline), `/admin/training`, `/admin/car-rental`,
  `/admin/content`, `/admin/settings`, `/admin/login`.
- Analytics (`src/lib/analytics.ts`) is computed from stored records only: totals, last-seven-day
  change, open, accepted, conversion, a 14-day series, by service area and by status. An empty
  store produces an empty dashboard — nothing is simulated.
- Status pipeline: new → reviewing → contacted → quoted → won → closed, with who/when history
  persisted on each record.
- Storage remains JSON under `var/enquiries`, extended with `notes`, `history` and `updatedAt`.

### Known gaps
- The administration UI is verified by authenticated server rendering plus typecheck and build; it
  has not been visually reviewed in a browser.
- No per-user accounts, no browser-based content editing, no email notification, and no vehicle
  inventory or course records yet.
- All photography remains placeholder and is captioned as such.
