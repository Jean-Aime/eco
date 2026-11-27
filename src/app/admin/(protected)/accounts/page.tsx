import type { RowDataPacket } from "mysql2/promise";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { query } from "@/lib/db";
import { Panel } from "@/components/admin/ui";
import {
  changeOwnPasswordAction,
  createAccountAction,
  resetAccountPasswordAction,
  setAccountStatusAction,
  updateAccountAction,
} from "../../account-actions";
import { AdminModal } from "@/components/admin/modal";

export const metadata = { title: "Accounts — Administration" };

type AccountRow = RowDataPacket & {
  id: number;
  username: string;
  full_name: string;
  email: string;
  role: string;
  status: string;
  last_login_at: Date | string | null;
};

export default async function AdminAccountsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const identity = await requireAdmin();
  requirePermission(identity, "accounts.manage");
  const flags = await searchParams;
  const accounts = await query<AccountRow[]>(
    `SELECT id, username, full_name, email, role, status, last_login_at
     FROM users ORDER BY username ASC`,
  );

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Accounts</h1>
          <p className="adm__sub">
            Named administrator accounts, roles and active status.
          </p>
        </div>
      </header>

      {flags.saved ? (
        <p className="note" style={{ marginTop: 0, marginBottom: 14 }} role="status">
          Account saved.
        </p>
      ) : null}
      {flags.error ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          {flags.error === "details"
            ? "A username, name and password are required."
            : "That username is already in use."}
        </p>
      ) : null}

      <div className="adm-grid adm-grid--2">
        <Panel title="Create account" aside="Named operator">
          <AdminModal triggerLabel="Create account" title="Create administrator account" description="Create an individually identifiable account with least-privilege access.">
          <form action={createAccountAction} className="adm-form">
            <label htmlFor="username">Login identifier</label>
            <input id="username" name="username" className="adm-input" required maxLength={60} />

            <label htmlFor="fullName">Full name</label>
            <input id="fullName" name="fullName" className="adm-input" required maxLength={120} />

            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className="adm-input" maxLength={190} />

            <label htmlFor="role">Role</label>
            <select id="role" name="role" className="adm-select" defaultValue="staff">
              <option value="super_admin">Super Administrator</option>
              <option value="operations_manager">Operations Manager</option>
              <option value="training_manager">Training Manager</option>
              <option value="rental_manager">Rental Manager</option>
              <option value="content_manager">Content Manager</option>
              <option value="staff">Staff / Viewer</option>
            </select>

            <label htmlFor="password">Temporary password</label>
            <input
              id="password"
              name="password"
              type="password"
              className="adm-input"
              required
              minLength={12}
              autoComplete="new-password"
            />

            <button type="submit" className="adm-btn adm-btn--primary">
              Create account
            </button>
          </form>
          </AdminModal>
        </Panel>

        <Panel title="Accounts" aside={`${accounts.length} total`}>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Login</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.id}>
                    <td>
                      <strong>{account.full_name}</strong>
                      <div className="adm-muted">{account.username}</div>
                    </td>
                    <td>
                      <AdminModal triggerLabel="Edit role" title={`Update role for ${account.full_name}`} triggerClassName="adm-btn adm-btn--quiet">
                      <form action={updateAccountAction} className="adm-form" style={{ gap: 6 }}>
                        <input type="hidden" name="id" value={account.id} />
                        <select
                          name="role"
                          className="adm-select"
                          defaultValue={account.role}
                          aria-label={`Role for ${account.full_name}`}
                        >
                          <option value="super_admin">Super Administrator</option>
                          <option value="operations_manager">Operations Manager</option>
                          <option value="training_manager">Training Manager</option>
                          <option value="rental_manager">Rental Manager</option>
                          <option value="content_manager">Content Manager</option>
                          <option value="staff">Staff / Viewer</option>
                        </select>
                        <button type="submit" className="adm-btn adm-btn--quiet">
                          Save role
                        </button>
                      </form>
                      </AdminModal>
                    </td>
                    <td>
                      <span className={`adm-badge adm-badge--${account.status === "active" ? "won" : "closed"}`}>
                        {account.status}
                      </span>
                    </td>
                    <td className="adm-muted">
                      {account.last_login_at
                        ? new Date(account.last_login_at).toLocaleString("en-GB")
                        : "Never"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div style={{ marginTop: 14 }}>
        <Panel title="Password reset and account status" aside="Sensitive operations">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Reset password</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.id}>
                    <td>
                      {account.full_name}
                      <div className="adm-muted">{account.username}</div>
                    </td>
                    <td>
                      <AdminModal triggerLabel="Reset password" title={`Reset password for ${account.full_name}`} triggerClassName="adm-btn adm-btn--quiet">
                      <form action={resetAccountPasswordAction} className="adm-form" style={{ gap: 6 }}>
                        <input type="hidden" name="id" value={account.id} />
                        <input
                          name="password"
                          type="password"
                          className="adm-input"
                          minLength={12}
                          required
                          placeholder="New password, 12+ characters"
                          autoComplete="new-password"
                        />
                        <button type="submit" className="adm-btn adm-btn--quiet">
                          Reset and revoke sessions
                        </button>
                      </form>
                      </AdminModal>
                    </td>
                    <td>
                      <AdminModal triggerLabel="Change status" title={`Update status for ${account.full_name}`} triggerClassName="adm-btn adm-btn--quiet">
                      <form action={setAccountStatusAction} className="adm-form" style={{ gap: 6 }}>
                        <input type="hidden" name="id" value={account.id} />
                        <select name="status" className="adm-select" defaultValue={account.status}>
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                        <button type="submit" className="adm-btn adm-btn--quiet">
                          Save status
                        </button>
                      </form>
                      </AdminModal>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div style={{ marginTop: 14 }}>
        <Panel title="Change your password" aside="Revokes all your sessions">
          <AdminModal triggerLabel="Change password" title="Change your password" description="Changing your password revokes all active sessions.">
          <form action={changeOwnPasswordAction} className="adm-form" style={{ maxWidth: 520 }}>
            <label htmlFor="currentPassword">Current password</label>
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              className="adm-input"
              required
              autoComplete="current-password"
            />
            <label htmlFor="newPassword">New password</label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              className="adm-input"
              minLength={12}
              required
              autoComplete="new-password"
            />
            <label htmlFor="confirmation">Confirm new password</label>
            <input
              id="confirmation"
              name="confirmation"
              type="password"
              className="adm-input"
              minLength={12}
              required
              autoComplete="new-password"
            />
            <button type="submit" className="adm-btn adm-btn--primary">
              Change password
            </button>
          </form>
          </AdminModal>
        </Panel>
      </div>
    </>
  );
}
