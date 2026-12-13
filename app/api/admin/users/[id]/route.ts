import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { getApiSession } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({ isActive: z.boolean() });

export async function PATCH(req: Request, { params }: Ctx) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  // Role comes from the database, not from the cookie
  if (session.role !== "admin") return NextResponse.json({ error: "Access denied" }, { status: 403 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (id === session.userId) {
    return NextResponse.json({ error: "You cannot change your own account status" }, { status: 400 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  await connectDB();
  const updated = await User.findByIdAndUpdate(id, { isActive: parsed.data.isActive }, { new: true });
  if (!updated) return NextResponse.json({ error: "User not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
