import Link from "next/link";
import type { ReactNode } from "react";
import type { Counted, DayPoint } from "@/lib/analytics";
import { statusLabel } from "@/lib/analytics";
import type { EnquiryStatus } from "@/lib/mysql-enquiry-store";

/* Presentational pieces for the administration area. No client state. */

export function StatCard({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: string | number;
  note?: string;
  tone?: "up" | "down";
}) {
  return (
    <div className="adm-stat">
      <div className="adm-stat__label">{label}</div>
      <div className="adm-stat__value">{value}</div>
      {note ? (
        <div className={`adm-stat__note${tone ? ` adm-stat__note--${tone}` : ""}`}>{note}</div>
      ) : null}
    </div>
  );
}

export function Panel({
  title,
  aside,
  link,
  children,
}: {
  title: string;
  aside?: string;
  link?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <section className="adm-panel">
      <div className="adm-panel__head">
        <h2 className="adm-panel__title">{title}</h2>
        {link ? (
          <Link href={link.href} className="adm-panel__link">
            {link.label} →
          </Link>
        ) : aside ? (
          <span className="adm-panel__aside">{aside}</span>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function BarList({
  items,
  tone,
  empty = "Nothing recorded yet.",
}: {
  items: Counted[];
  tone?: "status";
  empty?: string;
}) {
  if (items.length === 0) return <p className="adm-empty">{empty}</p>;
  const max = Math.max(...items.map((item) => item.count), 1);
  return (
    <div className="adm-bars">
      {items.map((item) => (
        <div key={item.key}>
          <div className="adm-bar__top">
            <span>{item.label}</span>
            <b>{item.count}</b>
          </div>
          <div className="adm-bar__track">
            <div
              className={`adm-bar__fill${tone === "status" ? " adm-bar__fill--status" : ""}`}
              style={{ width: `${Math.max(6, (item.count / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TrendChart({ data }: { data: DayPoint[] }) {
  const W = 640;
  const H = 190;
  const padX = 10;
  const padY = 14;
  const max = Math.max(1, ...data.map((point) => point.count));
  const step = data.length > 1 ? (W - padX * 2) / (data.length - 1) : 0;
  const points = data.map((point, index) => {
    const x = padX + index * step;
    const y = H - padY - (point.count / max) * (H - padY * 2);
    return [x, y] as const;
  });
  const line = points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${(W - padX).toFixed(1)},${H - padY} L${padX},${H - padY} Z`;
  const empty = data.every((point) => point.count === 0);

  return (
    <>
      <svg
        className="adm-trend"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Enquiry volume for the last ${data.length} days`}
      >
        <defs>
          <linearGradient id="admTrend" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#47c102" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#47c102" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((fraction) => (
          <line
            key={fraction}
            x1={padX}
            x2={W - padX}
            y1={padY + (H - padY * 2) * fraction}
            y2={padY + (H - padY * 2) * fraction}
            stroke="#eef4ee"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
        ))}
        <path d={area} fill="url(#admTrend)" />
        <path d={line} fill="none" stroke="#17a506" strokeWidth="2.4" strokeLinejoin="round" />
        {points.map(([x, y], index) =>
          data[index].count > 0 ? (
            <circle key={data[index].date} cx={x} cy={y} r="3.6" fill="#fff" stroke="#17a506" strokeWidth="2.2" />
          ) : null,
        )}
        {empty ? (
          <text x={W / 2} y={H / 2} textAnchor="middle" fill="#93a59b" fontSize="12">
            No enquiries in this period
          </text>
        ) : null}
      </svg>
      <div className="adm-trend__axis">
        <span>{data[0]?.label}</span>
        <span>{data[Math.floor(data.length / 2)]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </>
  );
}

export function StatusBadge({ status }: { status: EnquiryStatus }) {
  return <span className={`adm-badge adm-badge--${status}`}>{statusLabel(status)}</span>;
}

export function Empty({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="adm-empty">
      <strong>{title}</strong>
      {children}
    </div>
  );
}
