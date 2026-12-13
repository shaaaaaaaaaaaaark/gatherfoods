import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Category from "@/models/Category";
import Recipe from "@/models/Recipe";
import Post from "@/models/Post";
import { getApiSession } from "@/lib/auth";
import { categorySchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function PATCH(req: Request, { params }: Ctx) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Access denied" }, { status: 403 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  const parsed = categorySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { name } = parsed.data;

  await connectDB();
  const duplicate = await Category.findOne({
    _id: { $ne: id },
    name: { $regex: `^${escapeRe(name)}$`, $options: "i" },
  }).lean();
  if (duplicate) {
    return NextResponse.json({ error: "Category already exists" }, { status: 409 });
  }

  const existing: any = await Category.findById(id);
  if (!existing) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  const oldName = existing.name as string;
  existing.name = name;
  await existing.save();

  if (oldName !== name) {
    await Promise.all([
      Recipe.updateMany(
        { categories: oldName },
        { $set: { "categories.$[elem]": name } },
        { arrayFilters: [{ elem: oldName }] }
      ),
      Post.updateMany(
        { categories: oldName },
        { $set: { "categories.$[elem]": name } },
        { arrayFilters: [{ elem: oldName }] }
      ),
    ]);
  }

  return NextResponse.json({ ok: true, category: { id, name } });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Access denied" }, { status: 403 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  await connectDB();
  const deleted: any = await Category.findByIdAndDelete(id).lean();
  if (!deleted) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  await Promise.all([
    Recipe.updateMany({ categories: deleted.name }, { $pull: { categories: deleted.name } }),
    Post.updateMany({ categories: deleted.name }, { $pull: { categories: deleted.name } }),
  ]);

  return NextResponse.json({ ok: true });
}
