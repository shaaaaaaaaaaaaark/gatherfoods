import Link from "next/link";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import Recipe from "@/models/Recipe";
import MealPlan from "@/models/MealPlan";
import { addDays, formatRange, mondayOf, safeWeek, todayIso, weekStartDate } from "@/lib/dates";
import PlannerBoard from "./PlannerBoard";

export default async function PlannerPage({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const user = await requireUser();
  const { week } = await searchParams;
  const weekStart = safeWeek(week);
  const today = todayIso();
  const thisWeek = mondayOf(today);

  await connectDB();
  const [recipes, plan] = await Promise.all([
    Recipe.find({ ownerId: user._id, status: { $ne: "draft" } }).select("title").sort({ title: 1 }).lean(),
    MealPlan.findOne({ ownerId: user._id, weekStart: weekStartDate(weekStart) }).lean(),
  ]);

  const recipeList = recipes.map((r: any) => ({ id: String(r._id), title: r.title as string }));
  const titleOf = new Map(recipeList.map((r) => [r.id, r.title]));
  const entries = ((plan?.entries ?? []) as any[])
    .filter((e) => titleOf.has(String(e.recipeId)))
    .map((e) => ({ id: String(e._id), day: e.day as number, slot: e.slot as string, recipeId: String(e.recipeId) }));

  const todayIdx = weekStart === thisWeek ? (new Date(today + "T00:00:00Z").getUTCDay() + 6) % 7 : -1;

  return (
    <main className="page container">
      <div className="page-head">
        <div><h1>Meal planner</h1><p>Choose a recipe for each meal. Changes save automatically.</p></div>
        <div className="week-nav no-print">
          <Link href={`/planner?week=${addDays(weekStart, -7)}`} className="btn btn-outline btn-sm">← Prev</Link>
          <span className="week-label">{formatRange(weekStart)}</span>
          <Link href={`/planner?week=${addDays(weekStart, 7)}`} className="btn btn-outline btn-sm">Next →</Link>
          {weekStart !== thisWeek && <Link href="/planner" className="btn btn-ghost btn-sm">This week</Link>}
        </div>
      </div>

      {recipeList.length === 0 ? (
        <div className="empty">
          <h3>Add a recipe first</h3>
          <p>You need at least one recipe before you can plan meals.</p>
          <Link href="/recipes/new" className="btn">Add a recipe</Link>
        </div>
      ) : (
        <PlannerBoard
          weekStart={weekStart}
          recipes={recipeList}
          entries={entries}
          todayIdx={todayIdx}
          hasPlan={Boolean(plan)}
        />
      )}
    </main>
  );
}
