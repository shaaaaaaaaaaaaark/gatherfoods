import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Recipe from "@/models/Recipe";
import { getCurrentUser } from "@/lib/auth";

// Stops special characters in the search box from being treated as a pattern
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function RecipeList({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { q } = await searchParams;
  await connectDB();

  const filter: Record<string, unknown> = { ownerId: user._id };
  if (q?.trim()) filter.title = { $regex: escapeRegex(q.trim()), $options: "i" };

  const recipes = await Recipe.find(filter).sort({ updatedAt: -1 }).select("title ingredients").lean();

  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">My recipes</h1>
        <Link href="/recipes/new" className="bg-green-700 text-white px-3 py-1 rounded">
          + New recipe
        </Link>
      </div>

      <form method="GET" className="flex gap-2 mb-4">
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search by title"
          className="border p-2 rounded flex-1"
        />
        <button className="border px-3 rounded">Search</button>
        {q && (
          <Link href="/recipes" className="border px-3 rounded flex items-center">
            Clear
          </Link>
        )}
      </form>

      {recipes.length === 0 ? (
        <p className="text-gray-600">
          {q ? "No recipes match your search." : "You have no recipes yet. Create your first one!"}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {recipes.map((r) => (
            <li key={r._id.toString()}>
              <Link href={`/recipes/${r._id}`} className="block border rounded p-3 hover:bg-gray-50">
                <span className="font-semibold">{r.title}</span>
                <span className="text-sm text-gray-600 ml-2">
                  {r.ingredients.length} ingredient{r.ingredients.length === 1 ? "" : "s"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-6">
        <Link href="/dashboard" className="underline text-sm">← Back to dashboard</Link>
      </p>
    </main>
  );
}

export default function RecipesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <RecipeList searchParams={searchParams} />
    </Suspense>
  );
}
