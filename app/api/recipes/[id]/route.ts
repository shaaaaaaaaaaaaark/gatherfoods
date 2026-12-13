import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Recipe from "@/models/Recipe";
import MealPlan from "@/models/MealPlan";
import { getApiSession } from "@/lib/auth";
import { getCategoryNames } from "@/lib/categories";
import { recipeSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
  }

  const parsed = recipeSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await connectDB();
  const validCategories = await getCategoryNames();
  if (parsed.data.categories.some((c) => !validCategories.includes(c))) {
    return NextResponse.json({ error: "One or more selected categories are invalid" }, { status: 400 });
  }

  // The filter includes ownerId, so someone else's recipe is simply "not found"
  const updated = await Recipe.findOneAndUpdate(
    { _id: id, ownerId: session.userId },
    parsed.data,
    { new: true }
  );
  if (!updated) return NextResponse.json({ error: "Recipe not found" }, { status: 404 });

  if (parsed.data.status === "draft") {
    await MealPlan.updateMany({ ownerId: session.userId }, { $pull: { entries: { recipeId: id } } });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
  }

  await connectDB();
  const deleted = await Recipe.findOneAndDelete({ _id: id, ownerId: session.userId });
  if (!deleted) return NextResponse.json({ error: "Recipe not found" }, { status: 404 });

  // Keep meal plans consistent: remove the deleted recipe from every plan
  await MealPlan.updateMany({ ownerId: session.userId }, { $pull: { entries: { recipeId: id } } });
  return NextResponse.json({ ok: true });
}
