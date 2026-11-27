import Link from "next/link";
import { notFound } from "next/navigation";
import { SESSION_STATUSES, SESSION_STATUS_LABELS, getCourseById } from "@/lib/catalogue";
import { Empty } from "@/components/admin/ui";
import {
  createSessionAction,
  deleteCourseAction,
  deleteSessionAction,
  updateSessionAction,
} from "../../../catalogue-actions";
import { AdminModal } from "@/components/admin/modal";
import { EditCourseModalForm } from "@/components/admin/catalogue-modal-forms";

export const metadata = { title: "Course — Administration" };

function formatDate(value: string) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const fieldCell = { display: "grid", gap: 4 } as const;

export default async function AdminCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const flags = await searchParams;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) notFound();

  const course = await getCourseById(courseId);
  if (!course) notFound();

  return (
    <>
      <header className="adm__top">
        <div>
          <p className="adm-panel__aside" style={{ marginBottom: 8 }}>
            <Link href="/admin/training">Training</Link> / {course.title}
          </p>
          <h1 className="adm__title">{course.title}</h1>
          <p className="adm__sub">
            {course.code} · {course.level} · {course.durationHours} hours ·{" "}
            {course.active ? "Published" : "Draft"}
          </p>
        </div>
        <div className="adm__actions">
          <Link href="/admin/training" className="adm-btn adm-btn--quiet">
            Back to programme
          </Link>
        </div>
      </header>

      {flags.saved ? (
        <p
          className="note"
          style={{
            marginTop: 0,
            marginBottom: 14,
            background: "#e9f3ea",
            color: "#33503f",
            borderRadius: 14,
            padding: "10px 14px",
            fontSize: "0.82rem",
          }}
          role="status"
        >
          {flags.saved === "session" ? "Session saved." : "Course saved."}
        </p>
      ) : null}

      {flags.error === "code" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          Another course already uses that course code.
        </p>
      ) : null}

      {flags.error === "details" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          A course needs a course code and a title.
        </p>
      ) : null}
      {flags.error === "image" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          Use a valid HTTP(S) image link or upload an image file.
        </p>
      ) : null}

      {flags.error === "session" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          A session needs a valid start date. Check the end date too if one is entered.
        </p>
      ) : null}

      <div className="adm-detail">
        <section className="adm-panel">
          <div className="adm-panel__head">
            <h2 className="adm-panel__title">Course details</h2>
            <span className="adm-panel__aside">Public training page</span>
          </div>

          <AdminModal
            triggerLabel="Edit course"
            title="Update course"
            description="Update the catalogue details and public status."
            triggerClassName="adm-btn adm-btn--primary"
            size="large"
            defaultOpen={Boolean(flags.error && flags.error !== "session")}
            stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}`}
          >
            <EditCourseModalForm
              course={course}
              error={
                flags.error === "code"
                  ? "Another course already uses that course code."
                  : flags.error === "details"
                    ? "A course needs a course code and a title."
                    : flags.error === "image"
                      ? "Use a valid HTTP(S) image link or upload an image file."
                      : undefined
              }
            />
          </AdminModal>
        </section>

        <div style={{ display: "grid", gap: 14 }}>
          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Scheduled sessions</h2>
              <span className="adm-panel__aside">{course.sessions.length} sessions</span>
            </div>

            {course.sessions.length === 0 ? (
              <Empty title="No sessions scheduled">
                Learners cannot register for this course until at least one session is added.
              </Empty>
            ) : (
              <div style={{ display: "grid", gap: 18 }}>
                {course.sessions.map((session) => (
                  <div
                    key={session.id}
                    style={{ borderTop: "1px solid #eef4ee", paddingTop: 14 }}
                  >
                    <p className="adm-muted" style={{ fontSize: "0.78rem", margin: "0 0 8px" }}>
                      {formatDate(session.startsOn)}
                      {session.endsOn ? ` – ${formatDate(session.endsOn)}` : ""} ·{" "}
                      {SESSION_STATUS_LABELS[session.status]} · {session.seats} places
                    </p>

                    <AdminModal triggerLabel="Edit session" title="Update training session" triggerClassName="adm-btn adm-btn--quiet">
                    <form action={updateSessionAction} className="adm-form">
                      <input type="hidden" name="id" value={session.id} />
                      <input type="hidden" name="courseId" value={course.id} />

                      <div
                        style={{
                          display: "grid",
                          gap: 10,
                          gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                        }}
                      >
                        <div style={fieldCell}>
                          <label htmlFor={`starts-${session.id}`}>Starts</label>
                          <input
                            id={`starts-${session.id}`}
                            name="startsOn"
                            className="adm-input"
                            type="date"
                            defaultValue={session.startsOn}
                            required
                          />
                        </div>
                        <div style={fieldCell}>
                          <label htmlFor={`ends-${session.id}`}>Ends</label>
                          <input
                            id={`ends-${session.id}`}
                            name="endsOn"
                            className="adm-input"
                            type="date"
                            defaultValue={session.endsOn ?? ""}
                          />
                        </div>
                        <div style={fieldCell}>
                          <label htmlFor={`format-${session.id}`}>Format</label>
                          <input
                            id={`format-${session.id}`}
                            name="format"
                            className="adm-input"
                            defaultValue={session.format}
                            maxLength={40}
                          />
                        </div>
                        <div style={fieldCell}>
                          <label htmlFor={`seats-${session.id}`}>Places</label>
                          <input
                            id={`seats-${session.id}`}
                            name="seats"
                            className="adm-input"
                            type="number"
                            min={0}
                            defaultValue={session.seats}
                          />
                        </div>
                        <div style={fieldCell}>
                          <label htmlFor={`status-${session.id}`}>Status</label>
                          <select
                            id={`status-${session.id}`}
                            name="status"
                            className="adm-select"
                            defaultValue={session.status}
                          >
                            {SESSION_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {SESSION_STATUS_LABELS[status]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <label htmlFor={`location-${session.id}`}>Location</label>
                      <input
                        id={`location-${session.id}`}
                        name="location"
                        className="adm-input"
                        defaultValue={session.location}
                        maxLength={160}
                      />

                      <button type="submit" className="adm-btn adm-btn--primary">
                        Save session
                      </button>
                    </form>
                    </AdminModal>

                    <AdminModal triggerLabel="Delete session" title="Delete session?" description="Remove this scheduled course session." triggerClassName="adm-btn adm-btn--quiet">
                    <form action={deleteSessionAction} style={{ marginTop: 8 }}>
                      <input type="hidden" name="id" value={session.id} />
                      <input type="hidden" name="courseId" value={course.id} />
                      <button type="submit" className="adm-btn adm-btn--quiet" style={{ color: "#a33" }}>
                        Delete session
                      </button>
                    </form>
                    </AdminModal>
                  </div>
                ))}
              </div>
            )}

            <AdminModal triggerLabel="Add a session" title="Schedule training session" description="Add a scheduled session to this course." triggerClassName="adm-btn adm-btn--primary">
            <form action={createSessionAction} className="adm-form" style={{ marginTop: 20 }}>
              <input type="hidden" name="courseId" value={course.id} />
              <p className="mono mono--sm" style={{ margin: 0 }}>
                Add a session
              </p>

              <div
                style={{
                  display: "grid",
                  gap: 10,
                  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                }}
              >
                <div style={fieldCell}>
                  <label htmlFor="newStarts">Starts</label>
                  <input id="newStarts" name="startsOn" className="adm-input" type="date" required />
                </div>
                <div style={fieldCell}>
                  <label htmlFor="newEnds">Ends</label>
                  <input id="newEnds" name="endsOn" className="adm-input" type="date" />
                </div>
                <div style={fieldCell}>
                  <label htmlFor="newFormat">Format</label>
                  <input
                    id="newFormat"
                    name="format"
                    className="adm-input"
                    defaultValue={course.formats[0] ?? "Classroom"}
                    maxLength={40}
                  />
                </div>
                <div style={fieldCell}>
                  <label htmlFor="newSeats">Places</label>
                  <input
                    id="newSeats"
                    name="seats"
                    className="adm-input"
                    type="number"
                    min={0}
                    defaultValue={16}
                  />
                </div>
                <div style={fieldCell}>
                  <label htmlFor="newStatus">Status</label>
                  <select id="newStatus" name="status" className="adm-select" defaultValue="scheduled">
                    {SESSION_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {SESSION_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label htmlFor="newLocation">Location</label>
              <input
                id="newLocation"
                name="location"
                className="adm-input"
                defaultValue="EcoHealth training room, Kicukiro, Kigali"
                maxLength={160}
              />

              <button type="submit" className="adm-btn adm-btn--primary">
                Add session
              </button>
            </form>
            </AdminModal>
          </section>

          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Remove course</h2>
              <span className="adm-panel__aside">Permanent</span>
            </div>
            <p className="adm-muted" style={{ fontSize: "0.78rem", lineHeight: 1.55, marginTop: 0 }}>
              Deleting a course also deletes its scheduled sessions. To withdraw it temporarily,
              unpublish the course instead.
            </p>
            <AdminModal triggerLabel="Delete course" title="Delete course?" description="Deleting this course also deletes its scheduled sessions." triggerClassName="adm-btn adm-btn--quiet">
            <form action={deleteCourseAction} className="adm-form">
              <input type="hidden" name="id" value={course.id} />
              <label htmlFor="confirm">Type “delete” to confirm</label>
              <input id="confirm" name="confirm" className="adm-input" autoComplete="off" required />
              <button type="submit" className="adm-btn adm-btn--quiet" style={{ color: "#a33" }}>
                Delete course
              </button>
            </form>
            </AdminModal>
          </section>
        </div>
      </div>
    </>
  );
}
