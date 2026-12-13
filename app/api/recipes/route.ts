import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Recipe from "@/models/Recipe";
import { getApiSession } from "@/lib/auth";
import { getCategoryNames } from "@/lib/categories";
import { recipeSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const parsed = recipeSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await connectDB();
  const validCategories = await getCategoryNames();
  if (parsed.data.categories.some((c) => !validCategories.includes(c))) {
    return NextResponse.json({ error: "One or more selected categories are invalid" }, { status: 400 });
  }

  // ownerId comes from the session, never from the request body
  const recipe = await Recipe.create({ ...parsed.data, ownerId: session.userId });
  return NextResponse.json({ ok: true, id: recipe._id.toString() });
}
