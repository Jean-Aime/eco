import Link from "next/link";
import { listCourses } from "@/lib/catalogue";
import { listEnquiries } from "@/lib/mysql-enquiry-store";
import { Empty, Panel, StatCard, StatusBadge } from "@/components/admin/ui";
import { AdminModal } from "@/components/admin/modal";
import {
  CreateCourseModalForm,
  EditCourseModalForm,
} from "@/components/admin/catalogue-modal-forms";

export const metadata = { title: "Training — Administration" };

const OPEN = new Set(["new", "reviewing", "contacted", "quoted"]);

export default async function AdminTrainingPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; edit?: string }>;
}) {
  const flags = await searchParams;
  const [all, courses] = await Promise.all([listEnquiries(), listCourses()]);

  const requests = all.filter((record) => record.service === "corporate-training");
  const open = requests.filter((record) => OPEN.has(record.status)).length;
  const accepted = requests.filter((record) => record.status === "won").length;
  const participants = requests.reduce((sum, record) => {
    const value = Number(record.values.participants);
    return Number.isFinite(value) ? sum + value : sum;
  }, 0);

  const published = courses.filter((course) => course.active);
  const upcoming = courses.reduce(
    (sum, course) =>
      sum +
      course.sessions.filter(
        (session) => session.status === "scheduled" && session.startsOn >= new Date().toISOString().slice(0, 10),
      ).length,
    0,
  );

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Training</h1>
          <p className="adm__sub">
            The published course programme, its scheduled sessions, and corporate training
            requests submitted through the public training page.
          </p>
        </div>
        <div className="adm__actions">
          <AdminModal
            triggerLabel="Add course"
            title="Create course"
            description="Add course details and choose whether it is published."
            size="large"
            stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}`}
          >
            <CreateCourseModalForm sortOrder={courses.length + 1} />
          </AdminModal>
          <Link href="/admin/enquiries?status=new" className="adm-btn adm-btn--primary">
            New requests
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
          Training programme saved.
        </p>
      ) : null}

      {!flags.edit && flags.error === "code" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          Another course already uses that course code.
        </p>
      ) : null}

      {!flags.edit && flags.error === "details" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          A course needs a course code and a title.
        </p>
      ) : null}
      {!flags.edit && flags.error === "image" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          Use a valid HTTP(S) image link or upload an image file.
        </p>
      ) : null}

      <div className="adm-stats">
        <StatCard label="Courses" value={courses.length} note={`${published.length} published`} />
        <StatCard label="Scheduled sessions" value={upcoming} note="Upcoming, not cancelled" />
        <StatCard label="Corporate requests" value={requests.length} note={`${open} open`} />
        <StatCard label="Accepted" value={accepted} note={`${participants} learners requested`} />
      </div>

      <div className="adm-grid">
        <Panel title="Course catalogue" aside={`${courses.length} courses`}>
          {courses.length === 0 ? (
            <Empty title="No courses yet">
              Use Add course above to create the first programme entry. Published courses appear
              on the training page with their scheduled sessions.
            </Empty>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Course</th>
                    <th>Level</th>
                    <th>Sessions</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course.id}>
                      <td className="adm-muted">{course.code}</td>
                      <td>
                        <Link href={`/admin/training/${course.id}`}>{course.title}</Link>
                        <div className="adm-muted">
                          {course.durationHours}h · {course.category || "No category"}
                        </div>
                      </td>
                      <td>{course.level}</td>
                      <td>{course.sessions.length}</td>
                      <td>
                        <span
                          className={`adm-badge adm-badge--${course.active ? "won" : "closed"}`}
                        >
                          {course.active ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>
                        <AdminModal
                          triggerLabel="Edit"
                          title={`Edit ${course.title}`}
                          description="Update course details and public visibility."
                          triggerClassName="adm-btn adm-btn--quiet adm-table__action"
                          size="large"
                          defaultOpen={flags.edit === String(course.id)}
                          stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}:${flags.edit ?? ""}`}
                        >
                          <EditCourseModalForm
                            course={course}
                            returnTo="/admin/training"
                            error={
                              flags.edit === String(course.id)
                                ? flags.error === "code"
                                  ? "Another course already uses that course code."
                                  : flags.error === "details"
                                    ? "A course needs a course code and a title."
                                    : flags.error === "image"
                                      ? "Use a valid HTTP(S) image link or upload an image file."
                                      : undefined
                                : undefined
                            }
                          />
                        </AdminModal>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title="Corporate requests" aside={`${requests.length} total`}>
          {requests.length === 0 ? (
            <Empty title="No corporate requests yet">
              Requests submitted through the corporate training form appear here with their
              participant numbers and preferred delivery.
            </Empty>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Organisation</th>
                    <th>Participants</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((record) => (
                    <tr key={record.reference}>
                      <td>
                        <Link href={`/admin/enquiries/${record.reference}`} className="adm-ref">
                          {record.reference}
                        </Link>
                      </td>
                      <td>{record.values.organisation || record.values.fullName || "—"}</td>
                      <td>{record.values.participants || "—"}</td>
                      <td>
                        <StatusBadge status={record.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>

      <p className="adm-muted" style={{ fontSize: "0.78rem" }}>
        Requests follow the enquiry pipeline: New → Under review → Contacted → Quoted → Accepted →
        Closed. A request is never treated as a confirmed booking.
      </p>
    </>
  );
}
