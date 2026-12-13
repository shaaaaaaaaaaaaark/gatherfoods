"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { parseRecipesCsv, type CsvRecipe } from "@/lib/recipeCsv";

export const CSV_PREFILL_KEY = "gatherfoods_csv_prefill";

export default function ImportCsvControl() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [parsed, setParsed] = useState<CsvRecipe[]>([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function openInForm(recipe: CsvRecipe) {
    sessionStorage.setItem(CSV_PREFILL_KEY, JSON.stringify(recipe));
    router.push("/recipes/new?imported=1");
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setFileName(file.name);

    const text = await file.text();
    const list = parseRecipesCsv(text);
    if (list.length === 0) {
      setParsed([]);
      setError('No recipes found in that CSV. Make sure it has a "title" column header and at least one recipe row.');
      return;
    }

    if (list.length === 1) {
      openInForm(list[0]);
      return;
    }

    setParsed(list);
  }

  async function importAll() {
    if (parsed.length === 0) return;
    setBusy(true);
    setError("");
    const ready = parsed.map((r) => ({
      ...r,
      ingredients: r.ingredients.length ? r.ingredients : [{ name: "Ingredient", quantity: 1, unit: "" }],
      instructions: r.instructions || "See recipe details.",
    }));

    const res = await fetch("/api/recipes/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipes: ready }),
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Could not import recipes");
      return;
    }
    setParsed([]);
    setOpen(false);
    if (fileRef.current) fileRef.current.value = "";
    router.refresh();
  }

  return (
    <div>
      <button type="button" className="btn btn-outline" onClick={() => setOpen((v) => !v)}>
        Import CSV
      </button>

      {open && (
        <div className="card stack" style={{ marginTop: "0.9rem" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <h3 style={{ margin: 0 }}>Import recipes from CSV</h3>
              <p className="muted small" style={{ margin: 0 }}>
                A 1-recipe CSV will auto-fill the recipe form. Multi-recipe CSVs can be imported all at once or opened individually.
              </p>
            </div>
            <a href="/api/recipes/export?template=1" className="btn btn-ghost btn-sm" download>
              Download sample CSV
            </a>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="row">
            <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={onFileChange} disabled={busy} />
          </div>

          {parsed.length > 1 && (
            <div className="stack">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="small">
                  Found <strong>{parsed.length}</strong> recipes in <strong>{fileName}</strong>
                </span>
                <div className="row">
                  <button type="button" className="btn btn-sm" onClick={importAll} disabled={busy}>
                    {busy ? "Importing..." : `Import all ${parsed.length} recipes`}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={busy}
                    onClick={() => {
                      setParsed([]);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Ingredients</th>
                      <th style={{ width: 170 }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.map((r, idx) => (
                      <tr key={idx}>
                        <td>{r.title}</td>
                        <td className="muted small">{r.ingredients.length} items</td>
                        <td>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => openInForm(r)}>
                            Auto-fill in form
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
