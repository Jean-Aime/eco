"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = {
  href: string;
  label: string;
  icon: keyof typeof paths;
  badge?: boolean;
};

const paths = {
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  inbox: "M3 6h18v12H3zM3 6l9 7 9-7",
  users: "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-4A3.5 3.5 0 0 0 5 18.5V20M10.5 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.75a3.5 3.5 0 0 1 0 6.5",
  book: "M4 5h7a3 3 0 0 1 3 3v11a3 3 0 0 0-3-3H4zM20 5h-3a3 3 0 0 0-3 3v11a3 3 0 0 1 3-3h3z",
  car: "M5 16h14M6 16l1-5h10l1 5M7 16a1.5 1.5 0 1 0 3 0M14 16a1.5 1.5 0 1 0 3 0",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  file: "M6 3h8l4 4v14H6zM14 3v4h4",
  briefcase: "M3 8h18v13H3zM8 8V5h8v3M3 13h18M10 13v2h4v-2",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  shield: "M12 3l7 3v5c0 4.5-2.8 8-7 10-4.2-2-7-5.5-7-10V6zM9 12l2 2 4-4",
  key: "M15 7a4 4 0 1 0 2 7l4 4h-3v3h-3v-3h-2l-1-1a4 4 0 0 0-1-10z",
} as const;

const items: Item[] = [
  { href: "/admin", label: "Dashboard", icon: "grid" },
  { href: "/admin/enquiries", label: "Requests", icon: "inbox", badge: true },
  { href: "/admin/customers", label: "Customers", icon: "users" },
  { href: "/admin/services", label: "Services", icon: "layers" },
  { href: "/admin/training", label: "Training", icon: "book" },
  { href: "/admin/car-rental", label: "Car rental", icon: "car" },
  { href: "/admin/projects", label: "Projects", icon: "briefcase" },
  { href: "/admin/team", label: "Team", icon: "users" },
  { href: "/admin/content", label: "Insights", icon: "file" },
  { href: "/admin/audit", label: "Audit log", icon: "shield" },
  { href: "/admin/accounts", label: "Accounts", icon: "key" },
  { href: "/admin/settings", label: "Settings", icon: "gear" },
];

export function AdminNav({ openCount }: { openCount: number }) {
  const pathname = usePathname();

  return (
    <nav className="adm__nav" aria-label="Administration">
      {items.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d={paths[item.icon]} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {item.label}
            {item.badge && openCount > 0 ? <b>{openCount}</b> : null}
          </Link>
        );
      })}
    </nav>
  );
}

export type AdminNotice = {
  href: string;
  title: string;
  description: string;
  time: string;
};

export function AdminTopbar({
  openCount,
  notices,
}: {
  openCount: number;
  notices: AdminNotice[];
}) {
  const pathname = usePathname();
  const current = [...items]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href));

  return (
    <header className="adm__toolbar">
      <div className="adm__breadcrumb" aria-label="Current section">
        <span>Workspace</span>
        <span aria-hidden="true">/</span>
        <strong>{current?.label ?? "Administration"}</strong>
      </div>
      <div className="adm__toolbar-meta">
        <details className="adm-notifications">
          <summary aria-label={`Notifications: ${openCount} open requests`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Notifications</span>
            {openCount > 0 ? <b>{openCount > 99 ? "99+" : openCount}</b> : null}
          </summary>
          <div className="adm-notifications__panel" role="region" aria-label="Open request notifications">
            <div className="adm-notifications__head">
              <strong>Open requests</strong>
              <span>{openCount}</span>
            </div>
            {notices.length ? (
              <ul>
                {notices.map((notice) => (
                  <li key={notice.href}>
                    <Link href={notice.href}>
                      <strong>{notice.title}</strong>
                      <span>{notice.description}</span>
                      <time>{notice.time}</time>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="adm-notifications__empty">No open requests right now.</p>
            )}
            <Link href="/admin/enquiries" className="adm-notifications__all">
              View all requests
            </Link>
          </div>
        </details>
        <span className="adm__live"><i aria-hidden="true" /> Secure workspace</span>
        <Link href="/" target="_blank" rel="noreferrer">
          View website <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
