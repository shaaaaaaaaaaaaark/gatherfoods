import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Post from "@/models/Post";
import Recipe from "@/models/Recipe";
import { getApiSession } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

// Copy a community recipe into the user's own collection.
export async function POST(_req: Request, { params }: Ctx) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  await connectDB();
  const post: any = await Post.findById(id).lean();
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (String(post.authorId) === session.userId) {
    return NextResponse.json({ error: "This is already your recipe" }, { status: 400 });
  }

  const recipe = await Recipe.create({
    ownerId: session.userId,
    title: post.title,
    categories: post.categories,
    ingredients: post.ingredients,
    instructions: post.instructions,
  });
  return NextResponse.json({ ok: true, id: String(recipe._id) });
}
