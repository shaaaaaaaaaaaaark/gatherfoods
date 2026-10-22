"use client";
import { useRouter } from "next/navigation";

export default function DeleteButton({ id }: { id: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Delete this recipe? This cannot be undone.")) return;
    const res = await fetch(`/api/recipes/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/recipes");
      router.refresh();
    } else {
      alert("Could not delete the recipe.");
    }
  }

  return (
    <button onClick={handleDelete} className="border border-red-600 text-red-600 px-3 py-1 rounded">
      Delete
    </button>
  );
}
