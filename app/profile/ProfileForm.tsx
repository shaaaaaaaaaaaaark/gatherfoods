"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProfileForm({ name: initialName }: { name: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, currentPassword, newPassword }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: data.error ?? "Could not save" });
    setCurrent("");
    setNew("");
    setMsg({ ok: true, text: "Profile updated" });
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card form">
      {msg && <div className={`alert ${msg.ok ? "alert-ok" : "alert-error"}`}>{msg.text}</div>}
      <div className="field"><label htmlFor="name">Name</label><input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required /></div>
      <h3 style={{ marginTop: "0.5rem" }}>Change password</h3>
      <p className="muted small" style={{ margin: 0 }}>Leave blank to keep your current password.</p>
      <div className="field"><label htmlFor="cur">Current password</label><input id="cur" type="password" value={currentPassword} onChange={(e) => setCurrent(e.target.value)} /></div>
      <div className="field"><label htmlFor="new">New password</label><input id="new" type="password" minLength={8} value={newPassword} onChange={(e) => setNew(e.target.value)} /></div>
      <div><button className="btn" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button></div>
    </form>
  );
}
