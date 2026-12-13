import Link from "next/link";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import Recipe from "@/models/Recipe";

export default async function FindPage({ searchParams }: { searchParams: Promise<{ ingredients?: string }> }) {
  const user = await requireUser();
  const { ingredients = "" } = await searchParams;
  const wanted = ingredients.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

  let results: { id: string; title: string; matched: string[]; total: number }[] = [];
  if (wanted.length) {
    await connectDB();
    const recipes = await Recipe.find({ ownerId: user._id, status: { $ne: "draft" } }).lean();
    results = recipes
      .map((r: any) => {
        const matched = r.ingredients
          .filter((i: any) => wanted.some((w) => i.name.toLowerCase().includes(w)))
          .map((i: any) => i.name as string);
        return { id: String(r._id), title: r.title as string, matched, total: r.ingredients.length };
      })
      .filter((r) => r.matched.length > 0)
      .sort((a, b) => b.matched.length / b.total - a.matched.length / a.total);
  }

  return (
    <main className="page container" style={{ maxWidth: 760 }}>
      <p className="small"><Link href="/recipes">← All recipes</Link></p>
      <div className="page-head"><div><h1>Find by ingredients</h1><p>List what you have, separated by commas.</p></div></div>

      <form className="row" style={{ marginBottom: "1.5rem" }}>
        <input type="text" name="ingredients" defaultValue={ingredients} placeholder="e.g. egg, rice, garlic" style={{ flex: 1, minWidth: 220 }} />
        <button className="btn">Search</button>
      </form>

      {wanted.length > 0 && results.length === 0 && (
        <div className="empty"><h3>No matching recipes</h3><p>None of your recipes use those ingredients.</p></div>
      )}
      <div className="stack">
        {results.map((r) => (
          <Link key={r.id} href={`/recipes/${r.id}`} className="card card-link">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <h3 style={{ margin: 0 }}>{r.title}</h3>
              <span className="badge">{r.matched.length} of {r.total} ingredients match</span>
            </div>
            <p className="muted small" style={{ margin: "0.4rem 0 0" }}>Matches: {r.matched.join(", ")}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
