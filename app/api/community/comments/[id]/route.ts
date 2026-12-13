import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Comment from "@/models/Comment";
import { getApiSession } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, { params }: Ctx) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Comment not found" }, { status: 404 });

  await connectDB();
  const filter: Record<string, unknown> = { _id: id };
  if (session.role !== "admin") filter.authorId = session.userId; // own comments only, unless admin
  const deleted = await Comment.findOneAndDelete(filter);
  if (!deleted) return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
