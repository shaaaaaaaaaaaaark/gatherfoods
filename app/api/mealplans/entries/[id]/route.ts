import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import MealPlan from "@/models/MealPlan";
import { getApiSession } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, { params }: Ctx) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Entry not found" }, { status: 404 });

  await connectDB();
  // ownerId in the filter: users can only remove entries from their own plans
  const res = await MealPlan.updateOne(
    { ownerId: session.userId, "entries._id": id },
    { $pull: { entries: { _id: id } } }
  );
  if (res.modifiedCount === 0) return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
