"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Row = { name: string; quantity: string; unit: string };
type Props = {
  recipeId?: string;
  initial?: {
    title: string;
    instructions: string;
    ingredients: { name: string; quantity: number; unit: string }[];
  };
};

export default function RecipeForm({ recipeId, initial }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [instructions, setInstructions] = useState(initial?.instructions ?? "");
  const [rows, setRows] = useState<Row[]>(
    initial?.ingredients.map((i) => ({ name: i.name, quantity: String(i.quantity), unit: i.unit })) ?? [
      { name: "", quantity: "", unit: "" },
    ]
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateRow(index: number, field: keyof Row, value: string) {
    setRows(rows.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      title,
      instructions,
      ingredients: rows.map((r) => ({ name: r.name, quantity: Number(r.quantity), unit: r.unit })),
    };

    const res = await fetch(recipeId ? `/api/recipes/${recipeId}` : "/api/recipes", {
      method: recipeId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);

    router.push("/recipes");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Recipe title"
        required
        className="border p-2 rounded"
      />

      <h2 className="font-semibold mt-2">Ingredients</h2>
      {rows.map((row, i) => (
        <div key={i} className="flex gap-2">
          <input
            value={row.quantity}
            onChange={(e) => updateRow(i, "quantity", e.target.value)}
            placeholder="Qty"
            type="number"
            step="any"
            min="0"
            required
            className="border p-2 rounded w-20"
          />
          <input
            value={row.unit}
            onChange={(e) => updateRow(i, "unit", e.target.value)}
            placeholder="Unit (g, cup...)"
            className="border p-2 rounded w-32"
          />
          <input
            value={row.name}
            onChange={(e) => updateRow(i, "name", e.target.value)}
            placeholder="Ingredient"
            required
            className="border p-2 rounded flex-1"
          />
          {rows.length > 1 && (
            <button
              type="button"
              onClick={() => setRows(rows.filter((_, idx) => idx !== i))}
              className="border px-2 rounded"
              aria-label="Remove ingredient"
            >
              ✕
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => setRows([...rows, { name: "", quantity: "", unit: "" }])}
        className="border p-2 rounded self-start"
      >
        + Add ingredient
      </button>

      <h2 className="font-semibold mt-2">Instructions</h2>
      <textarea
        value={instructions}
        onChange={(e) => setInstructions(e.target.value)}
        placeholder="Preparation steps"
        required
        rows={6}
        className="border p-2 rounded"
      />

      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button disabled={loading} className="bg-green-700 text-white p-2 rounded">
        {loading ? "Saving..." : recipeId ? "Save changes" : "Create recipe"}
      </button>
    </form>
  );
}
