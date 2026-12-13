import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Post from "@/models/Post";
import Recipe from "@/models/Recipe";
import { getApiSession } from "@/lib/auth";
import { sharePostSchema } from "@/lib/validation";
import { ownedImageIds } from "@/lib/community";

// Share one of your own recipes with the community.
export async function POST(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const parsed = sharePostSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const { recipeId, description, images } = parsed.data;
  if (!mongoose.isValidObjectId(recipeId)) return NextResponse.json({ error: "Recipe not found" }, { status: 404 });

  await connectDB();
  const recipe: any = await Recipe.findOne({ _id: recipeId, ownerId: session.userId, status: { $ne: "draft" } }).lean();
  if (!recipe) return NextResponse.json({ error: "Recipe not found" }, { status: 404 });

  const imageIds = await ownedImageIds(images, session.userId);
  if (!imageIds) return NextResponse.json({ error: "Invalid image" }, { status: 400 });

  try {
    const post = await Post.create({
      authorId: session.userId,
      sourceRecipeId: recipe._id,
      title: recipe.title,
      description,
      categories: recipe.categories ?? [],
      ingredients: recipe.ingredients,
      instructions: recipe.instructions,
      images: imageIds,
    });
    return NextResponse.json({ ok: true, id: String(post._id) });
  } catch (e: any) {
    if (e?.code === 11000) return NextResponse.json({ error: "You already shared this recipe" }, { status: 409 });
    throw e;
  }
}
