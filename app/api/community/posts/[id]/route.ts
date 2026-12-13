import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Post from "@/models/Post";
import Comment from "@/models/Comment";
import { getApiSession } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

// The author (or an admin) can remove a post together with its comments.
export async function DELETE(_req: Request, { params }: Ctx) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  await connectDB();
  const filter: Record<string, unknown> = { _id: id };
  if (session.role !== "admin") filter.authorId = session.userId;
  const deleted = await Post.findOneAndDelete(filter);
  if (!deleted) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  await Comment.deleteMany({ postId: id });
  return NextResponse.json({ ok: true });
}
