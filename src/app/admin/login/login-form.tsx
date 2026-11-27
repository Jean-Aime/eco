"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm({
  configured,
  demoUsername,
  demoPassword,
  suggestedUsername,
  credentialHint,
}: {
  configured: boolean;
  demoUsername?: string;
  demoPassword?: string;
  suggestedUsername?: string;
  credentialHint?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const body = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/admin/login", { method: "POST", body });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(payload.error ?? "Could not sign in.");
        setPending(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setPending(false);
    }
  }

  if (!configured) {
    return (
      <p className="adm-login__error">
        Administration is not configured on this machine. Add a line reading
        {" "}
        <code>ADMIN_PASSWORD=your-password</code> to <code>.env.local</code>, then restart the
        server.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      {demoUsername && demoPassword ? (
        <p className="adm-login__note">
          Development sign-in — username <code>{demoUsername}</code>, password{" "}
          <code>{demoPassword}</code>.
        </p>
      ) : null}
      {credentialHint && !(demoUsername && demoPassword) ? (
        <p className="adm-login__note">{credentialHint}</p>
      ) : null}
      {error ? <p className="adm-login__error">{error}</p> : null}
      <div className="adm-login__field">
        <label htmlFor="username">Username</label>
        <input
          id="username"
          name="username"
          type="text"
          defaultValue={demoUsername ?? suggestedUsername ?? ""}
          autoComplete="username"
          required
          autoFocus
        />
      </div>
      <div className="adm-login__field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          defaultValue={demoPassword ?? ""}
          autoComplete="current-password"
          required
        />
      </div>
      <button type="submit" className="adm-btn adm-btn--primary" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}
