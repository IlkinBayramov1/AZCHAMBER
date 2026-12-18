"use client";

import { useState } from "react";
import { changePassword } from "../../api/auth.api";

export default function AccountSettings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      const res = await changePassword(currentPassword, newPassword);
      setStatus({ ok: true, text: res.message });
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setStatus({ ok: false, text: err instanceof Error ? err.message : "Could not change password." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="dash-head"><h1>Account Settings</h1></div>
      <div className="dash-card" style={{ maxWidth: 520 }}>
        <h2>Change Password</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <label className="field"><span>Current Password</span><input type="password" required value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} /></label>
          <label className="field"><span>New Password (min 8 chars)</span><input type="password" required minLength={8} value={newPassword} onChange={e => setNewPassword(e.target.value)} /></label>
          {status && <p className={status.ok ? "dash-ok" : "dash-error"}>{status.text}</p>}
          <div><button type="submit" className="btn btn--primary" disabled={busy}>{busy ? "Updating…" : "Update Password"}</button></div>
        </form>
      </div>
    </div>
  );
}
