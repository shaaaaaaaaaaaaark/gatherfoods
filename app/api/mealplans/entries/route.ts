import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import MealPlan from "@/models/MealPlan";
import Recipe from "@/models/Recipe";
import { getApiSession } from "@/lib/auth";
import { ISO_RE, SLOTS, weekStartDate } from "@/lib/dates";

const schema = z.object({
  weekStart: z.string().regex(ISO_RE),
  day: z.number().int().min(0).max(6),
  slot: z.enum(SLOTS),
  recipeId: z.string(),
});

// Put a recipe into a day / meal slot (replaces whatever was in that slot).
export async function POST(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid meal entry" }, { status: 400 });
  const { weekStart, day, slot, recipeId } = parsed.data;

  if (!mongoose.isValidObjectId(recipeId)) {
    return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
  }

  await connectDB();
  // Only the owner's own saved recipes can be planned
  if (!(await Recipe.exists({ _id: recipeId, ownerId: session.userId, status: { $ne: "draft" } }))) {
    return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
  }

  const plan = await MealPlan.findOneAndUpdate(
    { ownerId: session.userId, weekStart: weekStartDate(weekStart) },
    { $setOnInsert: { entries: [] } },
    { upsert: true, new: true }
  );
  await MealPlan.updateOne({ _id: plan._id }, { $pull: { entries: { day, slot } } });
  await MealPlan.updateOne({ _id: plan._id }, { $push: { entries: { day, slot, recipeId } } });
  return NextResponse.json({ ok: true });
}
