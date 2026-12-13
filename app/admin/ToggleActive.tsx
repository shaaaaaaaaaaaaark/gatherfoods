"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ToggleActive({
  id,
  name,
  isActive,
  onDone,
}: {
  id: string;
  name?: string;
  isActive: boolean;
  onDone?: (ok: boolean, text: string) => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    const nextActive = !isActive;
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: nextActive }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      const err = data.error ?? "Could not update the user";
      if (onDone) onDone(false, err);
      else alert(err);
      return;
    }
    if (onDone) {
      onDone(true, `${name ?? "User"} has been ${nextActive ? "reactivated" : "deactivated"}.`);
    }
    router.refresh();
  }

  return (
    <button onClick={toggle} disabled={busy} className={`btn btn-sm ${isActive ? "btn-danger" : "btn-outline"}`}>
      {isActive ? "Deactivate" : "Reactivate"}
    </button>
  );
}
