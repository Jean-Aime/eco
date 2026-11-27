"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { FloatingQuickHelp } from "./floating-quick-help";
import type { PublicCompanySettings } from "@/lib/company-settings";

export function PublicChrome({
  menu,
  company,
  children,
}: {
  menu: Array<{ code: string; slug: string; label: string }>;
  company: PublicCompanySettings;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <SiteHeader menu={menu} company={company} />
      <main id="content">{children}</main>
      <SiteFooter menu={menu} company={company} />
      <FloatingQuickHelp />
    </>
  );
}
