import { connectDB } from "@/lib/db";
import Category from "@/models/Category";

export const DEFAULT_CATEGORIES = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Dessert",
  "Snack",
  "Soup",
  "Vegetarian",
  "Seafood",
  "Drinks",
  "Other",
] as const;

export const CATEGORIES = DEFAULT_CATEGORIES;
export type CategoryName = string;

async function ensureSeededCategories() {
  const count = await Category.countDocuments();
  if (count > 0) return;

  try {
    await Category.bulkWrite(
      DEFAULT_CATEGORIES.map((name) => ({
        updateOne: {
          filter: { name },
          update: { $setOnInsert: { name } },
          upsert: true,
        },
      })),
      { ordered: false }
    );
  } catch (err: any) {
    if (err?.code !== 11000) throw err;
  }
}

export async function getCategories(): Promise<{ id: string; name: string }[]> {
  await connectDB();
  await ensureSeededCategories();
  const docs = await Category.find().sort({ name: 1 }).lean();
  return docs.map((d: any) => ({ id: String(d._id), name: d.name as string }));
}

export async function getCategoryNames(): Promise<string[]> {
  const list = await getCategories();
  return list.map((c) => c.name);
}

export const isCategory = (v: unknown, valid: readonly string[] = DEFAULT_CATEGORIES): v is string =>
  typeof v === "string" && valid.includes(v);
