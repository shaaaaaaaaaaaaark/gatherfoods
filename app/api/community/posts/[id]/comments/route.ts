import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Post from "@/models/Post";
import Comment from "@/models/Comment";
import { getApiSession } from "@/lib/auth";
import { commentSchema } from "@/lib/validation";
import { ownedImageIds } from "@/lib/community";

type Ctx = { params: Promise<{ id: string }> };

// Add a comment. A star rating (1-5) and images are optional.
export async function POST(req: Request, { params }: Ctx) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const parsed = commentSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const { text, rating, images } = parsed.data;

  await connectDB();
  const post: any = await Post.findById(id).select("authorId").lean();
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (rating !== null && String(post.authorId) === session.userId) {
    return NextResponse.json({ error: "You can't rate your own recipe" }, { status: 400 });
  }

  const imageIds = await ownedImageIds(images, session.userId);
  if (!imageIds) return NextResponse.json({ error: "Invalid image" }, { status: 400 });

  try {
    await Comment.create({ postId: id, authorId: session.userId, text, rating, images: imageIds });
  } catch (e: any) {
    if (e?.code === 11000) return NextResponse.json({ error: "You already rated this recipe" }, { status: 409 });
    throw e;
  }
  return NextResponse.json({ ok: true });
}
