/**
 * Insights content.
 *
 * These professional-practice notes make no claims about EcoHealth's history,
 * clients or certifications.
 */

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[] }
  | { type: "quote"; text: string };

export type Article = {
  slug: string;
  title: string;
  standfirst: string;
  category: "Health & Safety" | "Lifting & Rigging" | "Environment" | "Transport";
  published: string;
  readingMinutes: number;
  draft: boolean;
  body: Block[];
  imageUrl?: string;
};

export const articles: Article[] = [
  {
    slug: "preparing-for-an-ehs-assessment",
    title: "What to have ready before an environmental health and safety assessment",
    standfirst:
      "Most assessments do not fail on the quality of the site. They fail on the absence of a document nobody thought would be asked for.",
    category: "Health & Safety",
    published: "2026-10-14",
    readingMinutes: 5,
    draft: false,
    body: [
      {
        type: "p",
        text: "An assessment — whether it is a client audit, an insurer's review or a visit from an authority — is not really a test of how tidy a site is. It is a test of whether the organisation can demonstrate that it knows what its risks are and that it is doing something about them. Those are two different things, and the gap between them is where most findings come from.",
      },
      { type: "h2", text: "Start with what you already have" },
      {
        type: "p",
        text: "Before writing anything new, gather what exists. Most organisations hold more than they think: a lease with safety conditions attached, an induction sheet, a subcontractor's method statement, an incident email from two years ago. Reading that material first tells you what is genuinely missing, and it prevents the common mistake of producing a parallel system that contradicts the one people already use.",
      },
      { type: "h2", text: "The five things to have in one place" },
      {
        type: "list",
        items: [
          "A current list of the significant hazards on site, with the controls actually in place — not the controls that were planned.",
          "Evidence of competence for the tasks that require it: who is authorised to do what, and on what basis.",
          "Records showing equipment has been inspected and maintained, with dates and the person responsible.",
          "An incident and near-miss log, including the actions taken and whether they were closed out.",
          "Evidence that people were inducted and that they understood the induction — a signed sheet with no explanation is a weak record.",
        ],
      },
      { type: "h2", text: "What assessors actually look for" },
      {
        type: "p",
        text: "The pattern behind most findings is a mismatch between the documented arrangement and observable practice. A procedure says guards must be fitted; the guard is on the floor beside the machine. A register says training completed in March; the operator cannot describe the procedure. The document is not the finding — the gap is.",
      },
      {
        type: "quote",
        text: "If the paperwork and the site tell different stories, the paperwork loses. Prepare the site and the record together.",
      },
      { type: "h2", text: "A note on records" },
      {
        type: "p",
        text: "Records are only useful if they can be found by someone who did not create them. A folder on one supervisor's laptop is not a record system. Decide where the record lives, who can access it, and how long it is kept before the assessment, not during it.",
      },
      {
        type: "p",
        text: "None of this requires a large document set. A short, accurate system that people follow is more defensible than a comprehensive one that they do not.",
      },
    ],
  },
  {
    slug: "planning-a-lift",
    title: "Planning a lift: the five details that decide the operation",
    standfirst:
      "Lifting problems are rarely caused by the crane. They are caused by information that arrived after the plan was made.",
    category: "Lifting & Rigging",
    published: "2026-09-02",
    readingMinutes: 4,
    draft: false,
    body: [
      {
        type: "p",
        text: "A lifting operation is a short event with a long set of dependencies. By the time the load is in the air, almost every decision that matters has already been made. That is why the useful work happens before anyone arrives on site.",
      },
      { type: "h2", text: "1. The weight, not the estimate" },
      {
        type: "p",
        text: "The single most common cause of an unsafe lift is a load weight that was assumed. Nameplate data, delivery notes, manufacturer data sheets or a certified weighbridge ticket — any of these is better than a number someone remembers. Where the weight genuinely cannot be established, that is a finding in itself and the plan has to account for it.",
      },
      { type: "h2", text: "2. The centre of gravity" },
      {
        type: "p",
        text: "A load that is heavier on one side behaves differently from a symmetrical one, and the difference is not visible once it is off the ground. Asymmetric plant, partially filled tanks and fabricated assemblies all need this established before slinging is decided.",
      },
      { type: "h2", text: "3. The lifting points" },
      {
        type: "p",
        text: "Rated lifting points are part of the equipment's design. Points that were added later, or that are simply convenient, change the load path and the rating. If the intended points are not rated, the plan needs a different arrangement rather than a longer sling.",
      },
      { type: "h2", text: "4. The ground under the machine" },
      {
        type: "p",
        text: "Ground bearing capacity, voids, drains, recently backfilled trenches and the slope of the surface all affect the machine's stability. Access is part of this: a route that the machine can reach is not necessarily a route it can set up on.",
      },
      { type: "h2", text: "5. Who is responsible for the plan" },
      {
        type: "p",
        text: "Every lift has to have a named person accountable for the plan, and that person has to be identifiable on the day. Where more than one contractor is involved, the most common failure is two assumptions: each side believing the other holds the plan.",
      },
      {
        type: "quote",
        text: "If a lift cannot be described in one paragraph — what, how heavy, from where to where, and who is in charge — it is not ready to be scheduled.",
      },
      {
        type: "p",
        text: "None of these five points is complicated. The difficulty is that each one is usually held by a different person, and the plan is written before they have spoken.",
      },
    ],
  },
  {
    slug: "why-waste-segregation-fails",
    title: "Why waste segregation fails on site — and what actually fixes it",
    standfirst:
      "Segregation is not a labelling problem. It is a layout, timing and responsibility problem, and it is solved on the ground.",
    category: "Environment",
    published: "2026-07-21",
    readingMinutes: 4,
    draft: false,
    body: [
      {
        type: "p",
        text: "Most sites have a segregation policy. Fewer have segregation that survives a busy week. The difference is rarely down to how committed the workforce is; it is down to whether the arrangement makes the right action the easy one.",
      },
      { type: "h2", text: "Bins in the wrong place" },
      {
        type: "p",
        text: "A labelled bin at the site entrance does nothing for the person cutting timber at the far end of the plot. Waste gets separated where it is produced, or it does not get separated at all. That usually means small, movable containers at the point of work, emptied into larger bays on a schedule.",
      },
      { type: "h2", text: "Bays that fill before they are emptied" },
      {
        type: "p",
        text: "When a bay is full, the next load goes wherever there is space. Collection frequency has to be set against real volume — measured over a week or two, not estimated at mobilisation — and reviewed when the phase of work changes.",
      },
      { type: "h2", text: "No named owner" },
      {
        type: "p",
        text: "Segregation without an owner becomes everyone's secondary task. A named person, with a short daily check and authority to stop a skip being used wrongly, changes behaviour faster than any poster campaign.",
      },
      { type: "h2", text: "Documentation that arrives too late" },
      {
        type: "p",
        text: "If the transfer note or disposal record turns up weeks after collection, the site cannot verify that the stream went where it was supposed to. The documentation should be agreed at the point the arrangement is set up, with the format and frequency fixed in writing.",
      },
      {
        type: "quote",
        text: "The test of a segregation arrangement is not the policy document. It is what is in the skip on a Friday afternoon.",
      },
      {
        type: "p",
        text: "None of this is expensive. It is mostly a matter of placing containers correctly, emptying them on time, naming someone, and agreeing the paperwork before the first collection.",
      },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}

export const articleCategories = Array.from(new Set(articles.map((a) => a.category)));
