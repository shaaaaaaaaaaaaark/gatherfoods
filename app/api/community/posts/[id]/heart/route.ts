import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Post from "@/models/Post";
import { getApiSession } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

// Toggle the logged-in user's heart on a post.
export async function POST(_req: Request, { params }: Ctx) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  await connectDB();
  // Atomic: add the heart only if it is not there yet, otherwise remove it.
  const added = await Post.updateOne({ _id: id, hearts: { $ne: session.userId } }, { $addToSet: { hearts: session.userId } });
  if (added.matchedCount === 0) {
    await Post.updateOne({ _id: id }, { $pull: { hearts: session.userId } });
  }
  const post: any = await Post.findById(id).select("hearts").lean();
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  return NextResponse.json({
    ok: true,
    hearted: post.hearts.some((h: any) => String(h) === session.userId),
    count: post.hearts.length,
  });
}
