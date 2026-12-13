import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import MealPlan from "@/models/MealPlan";
import { getApiSession } from "@/lib/auth";
import { ISO_RE, weekStartDate } from "@/lib/dates";

export async function DELETE(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const week = searchParams.get("week") ?? "";
  if (!ISO_RE.test(week)) {
    return NextResponse.json({ error: "Invalid week" }, { status: 400 });
  }

  await connectDB();
  await MealPlan.findOneAndDelete({
    ownerId: session.userId,
    weekStart: weekStartDate(week),
  });
  return NextResponse.json({ ok: true });
}
