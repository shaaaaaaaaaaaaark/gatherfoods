"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { parseRecipesCsv, type CsvRecipe } from "@/lib/recipeCsv";

const CSV_PREFILL_KEY = "gatherfoods_csv_prefill";

type Ing = { name: string; quantity: string; unit: string };
type Initial = {
  id?: string;
  title: string;
  categories: string[];
  tags?: string[];
  instructions: string;
  status?: "draft" | "saved";
  ingredients: { name: string; quantity: number; unit: string }[];
};

export default function RecipeForm({
  initial,
  availableCategories,
}: {
  initial?: Initial;
  availableCategories: string[];
}) {
  const router = useRouter();
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [categories, setCategories] = useState<string[]>(initial?.categories ?? []);
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(", "));
  const [instructions, setInstructions] = useState(initial?.instructions ?? "");
  const [ings, setIngs] = useState<Ing[]>(
    initial?.ingredients.length
      ? initial.ingredients.map((i) => ({ name: i.name, quantity: String(i.quantity), unit: i.unit }))
      : [{ name: "", quantity: "", unit: "" }]
  );
  const [csvRecipes, setCsvRecipes] = useState<CsvRecipe[]>([]);
  const [selectedCsvIdx, setSelectedCsvIdx] = useState(0);
  const [csvNotice, setCsvNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isNew = !initial?.id;
  const isDraft = initial?.status === "draft";
  const categoryOptions = Array.from(new Set([...availableCategories, ...categories]));

  function applyCsvRecipe(r: CsvRecipe) {
    const catByLower = new Map(availableCategories.map((c) => [c.toLowerCase(), c]));
    const matchedCats = Array.from(
      new Set(
        (r.categories ?? [])
          .map((c) => catByLower.get(c.toLowerCase()))
          .filter((c): c is string => Boolean(c))
      )
    ).slice(0, 5);

    setTitle(r.title ?? "");
    setCategories(matchedCats);
    setTagsText((r.tags ?? []).join(", "));
    setInstructions(r.instructions ?? "");
    setIngs(
      r.ingredients.length
        ? r.ingredients.map((i) => ({
            name: i.name,
            quantity: String(i.quantity),
            unit: i.unit ?? "",
          }))
        : [{ name: "", quantity: "", unit: "" }]
    );
    setCsvNotice(`Auto-filled fields from CSV ("${r.title}"). Review and click Create recipe to save.`);
  }

  useEffect(() => {
    if (!isNew) return;
    const raw = sessionStorage.getItem(CSV_PREFILL_KEY);
    if (!raw) return;
    sessionStorage.removeItem(CSV_PREFILL_KEY);
    Promise.resolve().then(() => {
      try {
        const parsed = JSON.parse(raw) as CsvRecipe;
        applyCsvRecipe(parsed);
      } catch {
        // ignore invalid stored payload
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNew]);

  async function onCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setCsvNotice("");

    const text = await file.text();
    const list = parseRecipesCsv(text);
    if (list.length === 0) {
      setError('Could not read recipes from that CSV. Include a "title" header and at least one recipe row.');
      return;
    }
    setCsvRecipes(list);
    setSelectedCsvIdx(0);
    applyCsvRecipe(list[0]);
  }

  const update = (i: number, patch: Partial<Ing>) =>
    setIngs((p) => p.map((x, k) => (k === i ? { ...x, ...patch } : x)));

  async function submitWithStatus(status: "draft" | "saved") {
    setError("");
    setBusy(true);
    const tags = Array.from(
      new Set(
        tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      )
    );
    const body = {
      title,
      categories,
      tags,
      instructions,
      status,
      ingredients: ings
        .filter((i) => i.name.trim() || i.quantity)
        .map((i) => ({ name: i.name, quantity: Number(i.quantity), unit: i.unit })),
    };
    const res = await fetch(initial?.id ? `/api/recipes/${initial.id}` : "/api/recipes", {
      method: initial?.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not save the recipe");
      setBusy(false);
      return;
    }
    router.push(initial?.id ? `/recipes/${initial.id}` : "/recipes");
    router.refresh();
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitWithStatus("saved");
  }

  async function onDiscardDraft() {
    if (!initial?.id) return;
    if (!confirm("Discard this draft recipe?")) return;
    setBusy(true);
    const res = await fetch(`/api/recipes/${initial.id}`, { method: "DELETE" });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.ok) {
      router.push("/recipes");
      router.refresh();
    } else {
      setError("Could not discard the draft");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card form">
      {isNew && (
        <div
          style={{
            padding: "0.85rem 1rem",
            borderRadius: 10,
            background: "var(--green-50)",
            border: "1px dashed #9fd1b0",
            display: "grid",
            gap: "0.5rem",
          }}
        >
          <div className="row" style={{ justifyContent: "space-between" }}>
            <strong className="small">Import from CSV (auto-fills fields below)</strong>
            <a href="/api/recipes/export?template=1" className="small" download>
              Download sample CSV
            </a>
          </div>
          <div className="row">
            <input ref={csvInputRef} type="file" accept=".csv,text/csv" onChange={onCsvUpload} disabled={busy} />
          </div>
          {csvRecipes.length > 1 && (
            <div className="row">
              <label htmlFor="csvPick" className="small muted">Pick recipe from CSV:</label>
              <select
                id="csvPick"
                value={selectedCsvIdx}
                style={{ width: "auto", minWidth: 220 }}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  setSelectedCsvIdx(idx);
                  if (csvRecipes[idx]) applyCsvRecipe(csvRecipes[idx]);
                }}
              >
                {csvRecipes.map((r, i) => (
                  <option key={i} value={i}>{i + 1}. {r.title}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {csvNotice && <div className="alert alert-ok">{csvNotice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="field">
        <label htmlFor="title">Title</label>
        <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} />
      </div>

      <div className="field">
        <label>Categories (up to 5)</label>
        <div className="row" style={{ gap: "0.4rem" }}>
          {categoryOptions.map((c) => {
            const on = categories.includes(c);
            return (
              <button
                type="button"
                key={c}
                className={`chip ${on ? "on" : ""}`}
                aria-pressed={on}
                onClick={() =>
                  setCategories((p) => (on ? p.filter((x) => x !== c) : p.length < 5 ? [...p, c] : p))
                }
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      <div className="field">
        <label htmlFor="tags">Tags (optional, comma-separated)</label>
        <input
          id="tags"
          type="text"
          value={tagsText}
          onChange={(e) => setTagsText(e.target.value)}
          placeholder="e.g. quick, spicy, budget"
        />
      </div>

      <div className="field">
        <label>Ingredients</label>
        {ings.map((ing, i) => (
          <div key={i} className="ing-row">
            <input type="text" placeholder="Ingredient (e.g. Flour)" value={ing.name} onChange={(e) => update(i, { name: e.target.value })} />
            <input type="number" step="any" min="0" placeholder="Qty" value={ing.quantity} onChange={(e) => update(i, { quantity: e.target.value })} />
            <input type="text" placeholder="Unit (g, cup...)" value={ing.unit} onChange={(e) => update(i, { unit: e.target.value })} />
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setIngs((p) => (p.length > 1 ? p.filter((_, k) => k !== i) : p))}
              aria-label="Remove ingredient"
            >
              ✕
            </button>
          </div>
        ))}
        <div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setIngs((p) => [...p, { name: "", quantity: "", unit: "" }])}
          >
            + Add ingredient
          </button>
        </div>
      </div>

      <div className="field">
        <label htmlFor="instructions">Instructions</label>
        <textarea id="instructions" value={instructions} onChange={(e) => setInstructions(e.target.value)} required />
      </div>

      <div className="row">
        <button className="btn" disabled={busy}>
          {busy ? "Saving..." : isNew ? "Create recipe" : isDraft ? "Save recipe" : "Save changes"}
        </button>
        {(isNew || isDraft) && (
          <button type="button" className="btn btn-outline" disabled={busy} onClick={() => submitWithStatus("draft")}>
            Save as draft
          </button>
        )}
        {isDraft && (
          <button type="button" className="btn btn-danger" disabled={busy} onClick={onDiscardDraft}>
            Discard draft
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={() => router.back()}>
          Cancel
        </button>
      </div>
    </form>
  );
}
