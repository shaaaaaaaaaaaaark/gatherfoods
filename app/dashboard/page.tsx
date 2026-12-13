import Link from "next/link";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import Recipe from "@/models/Recipe";
import MealPlan from "@/models/MealPlan";
import { SLOTS, mondayOf, todayIso, weekStartDate } from "@/lib/dates";

export default async function DashboardPage() {
  const user = await requireUser();
  await connectDB();

  const today = todayIso();
  const monday = mondayOf(today);
  const dayIdx = (new Date(today + "T00:00:00Z").getUTCDay() + 6) % 7;

  const [recipeCount, planCount, plan] = await Promise.all([
    Recipe.countDocuments({ ownerId: user._id, status: { $ne: "draft" } }),
    MealPlan.countDocuments({ ownerId: user._id }),
    MealPlan.findOne({ ownerId: user._id, weekStart: weekStartDate(monday) }).lean(),
  ]);

  const todays = ((plan?.entries ?? []) as any[]).filter((e) => e.day === dayIdx);
  const recipes = await Recipe.find({ _id: { $in: todays.map((e) => e.recipeId) }, ownerId: user._id })
    .select("title")
    .lean();
  const titleOf = new Map(recipes.map((r: any) => [String(r._id), r.title]));

  return (
    <main className="page container">
      <div className="page-head">
        <div>
          <h1>Hello, {user.name}</h1>
          <p>Here's what's cooking this week.</p>
        </div>
        <Link href="/recipes/new" className="btn">+ New recipe</Link>
      </div>

      <div className="grid grid-4" style={{ marginBottom: "1.5rem" }}>
        <div className="card stat"><div className="stat-num">{recipeCount}</div><div className="stat-label">Recipes saved</div></div>
        <div className="card stat"><div className="stat-num">{planCount}</div><div className="stat-label">Weeks planned</div></div>
        <div className="card stat"><div className="stat-num">{todays.length}</div><div className="stat-label">Meals planned today</div></div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
        <div className="card">
          <h2>Today's meals</h2>
          {todays.length === 0 ? (
            <p className="muted">Nothing planned for today. <Link href="/planner">Open the planner</Link></p>
          ) : (
            <ul className="ing-list" style={{ listStyle: "none", padding: 0 }}>
              {SLOTS.map((s) => {
                const e = todays.find((t) => t.slot === s);
                if (!e) return null;
                return (
                  <li key={s} style={{ marginBottom: "0.5rem" }}>
                    <span className="badge" style={{ textTransform: "capitalize", marginRight: 8 }}>{s}</span>
                    <Link href={`/recipes/${e.recipeId}`}>{titleOf.get(String(e.recipeId)) ?? "Recipe"}</Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="card">
          <h2>Quick links</h2>
          <div className="stack">
            <div><Link href="/recipes">Browse my recipes</Link></div>
            <div><Link href="/recipes/find">Find recipes by ingredients</Link></div>
            <div><Link href="/planner">Plan this week</Link></div>
            <div><Link href="/shopping-list">View shopping list</Link></div>
            <div><Link href="/community">Explore the community</Link></div>
          </div>
        </div>
      </div>
    </main>
  );
}
