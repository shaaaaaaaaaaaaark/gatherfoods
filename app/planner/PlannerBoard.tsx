"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DAYS, SLOTS, dayLabel } from "@/lib/dates";

type Entry = { id: string; day: number; slot: string; recipeId: string };
type Props = {
  weekStart: string;
  recipes: { id: string; title: string }[];
  entries: Entry[];
  todayIdx: number;
  hasPlan: boolean;
};

export default function PlannerBoard({ weekStart, recipes, entries, todayIdx, hasPlan }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const titleOf = new Map(recipes.map((r) => [r.id, r.title]));

  async function add(day: number, slot: string, recipeId: string) {
    if (!recipeId) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/mealplans/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekStart, day, slot, recipeId }),
    });
    if (!res.ok) setError((await res.json()).error ?? "Could not save");
    setBusy(false);
    router.refresh();
  }

  async function remove(id: string) {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/mealplans/entries/${id}`, { method: "DELETE" });
    if (!res.ok) setError((await res.json()).error ?? "Could not remove");
    setBusy(false);
    router.refresh();
  }

  async function deletePlan() {
    if (!confirm("Delete this week's meal plan? All planned meals for this week will be removed.")) return;
    setBusy(true);
    setError("");
    const res = await fetch(`/api/mealplans?week=${encodeURIComponent(weekStart)}`, { method: "DELETE" });
    if (!res.ok) setError((await res.json()).error ?? "Could not delete meal plan");
    setBusy(false);
    router.refresh();
  }

  return (
    <div>
      {error && <div className="alert alert-error" style={{ marginBottom: "0.75rem" }}>{error}</div>}
      <div className="planner" style={{ opacity: busy ? 0.7 : 1 }}>
        <table>
          <thead>
            <tr>
              <th className="slot-col" />
              {DAYS.map((d, i) => (
                <th key={d} className={i === todayIdx ? "today" : ""}>
                  {d.slice(0, 3)}
                  <div style={{ fontWeight: 400, fontSize: "0.8rem" }}>{dayLabel(weekStart, i)}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SLOTS.map((slot) => (
              <tr key={slot}>
                <td className="slot-col">{slot}</td>
                {DAYS.map((_, day) => {
                  const entry = entries.find((e) => e.day === day && e.slot === slot);
                  return (
                    <td key={day}>
                      <div className="cell">
                        {entry ? (
                          <div className="meal">
                            <Link href={`/recipes/${entry.recipeId}`}>{titleOf.get(entry.recipeId)}</Link>
                            <button onClick={() => remove(entry.id)} aria-label="Remove meal" disabled={busy}>✕</button>
                          </div>
                        ) : (
                          <select
                            value=""
                            disabled={busy}
                            onChange={(e) => add(day, slot, e.target.value)}
                            aria-label={`Add ${slot} on ${DAYS[day]}`}
                          >
                            <option value="">+ Add</option>
                            {recipes.map((r) => (
                              <option key={r.id} value={r.id}>{r.title}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row no-print" style={{ justifyContent: "space-between", marginTop: "1rem" }}>
        <Link href={`/shopping-list?week=${weekStart}`} className="btn">🛒 Shopping list for this week</Link>
        {(hasPlan || entries.length > 0) && (
          <button type="button" className="btn btn-danger btn-sm" onClick={deletePlan} disabled={busy}>
            Delete meal plan
          </button>
        )}
      </div>
    </div>
  );
}
