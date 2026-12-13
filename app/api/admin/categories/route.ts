import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Category from "@/models/Category";
import { getApiSession } from "@/lib/auth";
import { categorySchema } from "@/lib/validation";

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function POST(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Access denied" }, { status: 403 });

  const parsed = categorySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { name } = parsed.data;

  await connectDB();
  const existing = await Category.findOne({
    name: { $regex: `^${escapeRe(name)}$`, $options: "i" },
  }).lean();
  if (existing) {
    return NextResponse.json({ error: "Category already exists" }, { status: 409 });
  }

  const created = await Category.create({ name });
  return NextResponse.json({ ok: true, category: { id: String(created._id), name: created.name } });
}
