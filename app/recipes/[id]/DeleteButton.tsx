"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (!confirm("Delete this recipe? It will also be removed from your meal plans.")) return;
    setBusy(true);
    const res = await fetch(`/api/recipes/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/recipes");
      router.refresh();
    } else {
      setBusy(false);
      alert("Could not delete the recipe");
    }
  }

  return <button onClick={onDelete} disabled={busy} className="btn btn-danger">{busy ? "Deleting..." : "Delete"}</button>;
}
