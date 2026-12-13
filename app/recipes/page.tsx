import Link from "next/link";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import Recipe from "@/models/Recipe";
import { getCategoryNames } from "@/lib/categories";

export default async function RecipesPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const user = await requireUser();
  const { q, category } = await searchParams;
  await connectDB();

  const categories = await getCategoryNames();
  const filter: Record<string, unknown> = { ownerId: user._id };
  if (q?.trim()) filter.title = { $regex: q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  if (category && categories.includes(category)) filter.categories = category;
  const recipes = await Recipe.find(filter).sort({ createdAt: -1 }).lean();

  return (
    <main className="page container">
      <div className="page-head">
        <div>
          <h1>My recipes</h1>
          <p>{recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}{q ? ` matching "${q}"` : ""}</p>
        </div>
        <div className="row">
          <Link href="/recipes/find" className="btn btn-outline">Find by ingredients</Link>
          <Link href="/recipes/new" className="btn">+ New recipe</Link>
        </div>
      </div>

      <form className="row no-print" style={{ marginBottom: "0.9rem" }}>
        {category && <input type="hidden" name="category" value={category} />}
        <input type="text" name="q" defaultValue={q ?? ""} placeholder="Search recipes by title..." style={{ maxWidth: 360 }} />
        <button className="btn btn-outline">Search</button>
        {(q || category) && <Link href="/recipes" className="btn btn-ghost">Clear</Link>}
      </form>

      <div className="row no-print" style={{ marginBottom: "1.25rem" }}>
        <Link href={q ? `/recipes?q=${encodeURIComponent(q)}` : "/recipes"} className={`chip ${!category ? "on" : ""}`}>All</Link>
        {categories.map((c) => (
          <Link key={c} href={`/recipes?category=${encodeURIComponent(c)}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={`chip ${category === c ? "on" : ""}`}>{c}</Link>
        ))}
      </div>

      {recipes.length === 0 ? (
        <div className="empty">
          <h3>{q ? "No recipes match your search" : "No recipes yet"}</h3>
          <p>{q ? "Try a different title." : "Add your first recipe to get started."}</p>
          {!q && <Link href="/recipes/new" className="btn">Add a recipe</Link>}
        </div>
      ) : (
        <div className="grid grid-3">
          {recipes.map((r: any) => (
            <Link key={String(r._id)} href={`/recipes/${r._id}`} className="card card-link">
              <h3>{r.title}</h3>
              <p className="muted small" style={{ marginBottom: "0.6rem" }}>
                {r.ingredients.slice(0, 4).map((i: any) => i.name).join(", ")}
                {r.ingredients.length > 4 ? "..." : ""}
              </p>
              <div className="row" style={{ gap: "0.35rem" }}>
                {r.status === "draft" && <span className="badge badge-gray">Draft</span>}
                {(r.categories ?? []).map((c: string) => <span key={c} className="badge">{c}</span>)}
                <span className="badge badge-gray">{r.ingredients.length} ingredients</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
