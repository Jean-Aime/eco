import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  adminConfigured,
  adminUsername,
  demoLoginEnabled,
  isAdmin,
} from "@/lib/admin-session";
import { LoginForm } from "./login-form";
import "../admin.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in — EcoHealth Administration",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  const useDevelopmentDemo =
    demoLoginEnabled() && !process.env.ADMIN_PASSWORD && !process.env.ADMIN_USERNAME;

  return (
    <div className="adm-login">
      <div className="adm-login__card">
        <img
          className="adm-login__mark"
          src="/media/ecohealth-mark.png"
          alt="EcoHealth & Transport Solutions Ltd"
          width={92}
          height={46}
        />
        <h1 className="adm-login__title">Administration</h1>
        <p className="adm-login__text">
          Service enquiries, corporate training requests and vehicle rental requests submitted
          through the public site are reviewed here. Access is restricted to the operations desk.
        </p>
        <LoginForm
          configured={adminConfigured()}
          demoUsername={useDevelopmentDemo ? adminUsername() : undefined}
          demoPassword={useDevelopmentDemo ? "ecohealth2026" : undefined}
          suggestedUsername={process.env.ADMIN_USERNAME?.trim() || "admin"}
          credentialHint={`Sign in with username "${process.env.ADMIN_USERNAME?.trim() || "admin"}" and the password configured as ADMIN_PASSWORD in .env.local.`}
        />
        <p className="adm-login__note">
          Set <code>ADMIN_USERNAME</code> and <code>ADMIN_PASSWORD</code> in <code>.env.local</code>{" "}
          to configure sign-in. For an existing account, use the configured account credentials.
        </p>
      </div>
    </div>
  );
}
