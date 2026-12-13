import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Recipe from "@/models/Recipe";
import { getApiSession } from "@/lib/auth";
import { getCategoryNames } from "@/lib/categories";
import { recipeSchema } from "@/lib/validation";

const importSchema = z.object({
  recipes: z.array(recipeSchema).min(1, "No recipes to import").max(100, "Import up to 100 recipes at once"),
});

export async function POST(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const parsed = importSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await connectDB();
  const validCategories = await getCategoryNames();
  const categoryByLower = new Map(validCategories.map((c) => [c.toLowerCase(), c]));

  const docs = parsed.data.recipes.map((r) => ({
    ...r,
    categories: Array.from(
      new Set(
        r.categories
          .map((c) => categoryByLower.get(c.toLowerCase()))
          .filter((c): c is string => Boolean(c))
      )
    ).slice(0, 5),
    status: "saved",
    ownerId: session.userId,
  }));

  await Recipe.insertMany(docs);
  return NextResponse.json({ ok: true, count: docs.length });
}
