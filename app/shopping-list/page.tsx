import Link from "next/link";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import Recipe from "@/models/Recipe";
import MealPlan from "@/models/MealPlan";
import { addDays, formatRange, mondayOf, safeWeek, todayIso, weekStartDate } from "@/lib/dates";
import { aggregateIngredients } from "@/lib/shoppingList";
import ShoppingChecklist from "./ShoppingChecklist";

export default async function ShoppingListPage({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const user = await requireUser();
  const { week } = await searchParams;
  const weekStart = safeWeek(week);
  const thisWeek = mondayOf(todayIso());

  await connectDB();
  const plan: any = await MealPlan.findOne({ ownerId: user._id, weekStart: weekStartDate(weekStart) }).lean();
  const entries: any[] = plan?.entries ?? [];

  const ids = [...new Set(entries.map((e) => String(e.recipeId)))];
  const recipes: any[] = ids.length ? await Recipe.find({ _id: { $in: ids }, ownerId: user._id }).lean() : [];
  const byId = new Map(recipes.map((r) => [String(r._id), r]));

  // a recipe planned twice contributes its ingredients twice
  const planned = entries.map((e) => byId.get(String(e.recipeId))).filter(Boolean);
  const items = aggregateIngredients(planned);

  return (
    <main className="page container" style={{ maxWidth: 760 }}>
      <div className="page-head">
        <div><h1>Shopping list</h1><p>{planned.length} planned {planned.length === 1 ? "meal" : "meals"} this week</p></div>
        <div className="week-nav no-print">
          <Link href={`/shopping-list?week=${addDays(weekStart, -7)}`} className="btn btn-outline btn-sm">←</Link>
          <span className="week-label">{formatRange(weekStart)}</span>
          <Link href={`/shopping-list?week=${addDays(weekStart, 7)}`} className="btn btn-outline btn-sm">→</Link>
          {weekStart !== thisWeek && <Link href="/shopping-list" className="btn btn-ghost btn-sm">This week</Link>}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="empty">
          <h3>Nothing to buy</h3>
          <p>Plan some meals for this week and the ingredients will appear here.</p>
          <Link href={`/planner?week=${weekStart}`} className="btn">Open the planner</Link>
        </div>
      ) : (
        <ShoppingChecklist key={weekStart} weekStart={weekStart} items={items} />
      )}
    </main>
  );
}
