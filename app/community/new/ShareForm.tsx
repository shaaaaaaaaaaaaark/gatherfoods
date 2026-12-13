"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader from "@/components/ImageUploader";

export default function ShareForm({ recipes, initialRecipeId }: { recipes: { id: string; title: string }[]; initialRecipeId: string }) {
  const router = useRouter();
  const [recipeId, setRecipeId] = useState(initialRecipeId);
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/community/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipeId, description, images }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not share the recipe");
      setBusy(false);
      return;
    }
    router.push(`/community/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card form">
      {error && <div className="alert alert-error">{error}</div>}
      <div className="field">
        <label htmlFor="r">Recipe</label>
        <select id="r" value={recipeId} onChange={(e) => setRecipeId(e.target.value)} required>
          <option value="">Choose one of your recipes...</option>
          {recipes.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="d">Say something about it (optional)</label>
        <textarea id="d" style={{ minHeight: 100 }} maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A family favorite, great for rainy days..." />
      </div>
      <div className="field"><label>Photos (optional)</label><ImageUploader ids={images} onChange={setImages} /></div>
      <p className="muted small" style={{ margin: 0 }}>A copy of the recipe is shared. Later edits to your original won't change the shared post.</p>
      <div><button className="btn" disabled={busy || !recipeId}>{busy ? "Sharing..." : "Share with the community"}</button></div>
    </form>
  );
}
