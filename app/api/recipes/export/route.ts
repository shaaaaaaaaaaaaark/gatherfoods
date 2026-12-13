import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Recipe from "@/models/Recipe";
import { getApiSession } from "@/lib/auth";
import { recipesToCsv, SAMPLE_RECIPE_CSV } from "@/lib/recipeCsv";

export async function GET(req: Request) {
  const session = await getApiSession();
  if (!session) return new Response("Not logged in", { status: 401 });

  const { searchParams } = new URL(req.url);
  if (searchParams.get("template") === "1") {
    return new Response(SAMPLE_RECIPE_CSV, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="gatherfoods-sample-recipes.csv"',
      },
    });
  }

  const id = searchParams.get("id");
  const q = searchParams.get("q")?.trim();
  const category = searchParams.get("category")?.trim();

  await connectDB();

  const filter: Record<string, unknown> = { ownerId: session.userId };
  if (id) {
    if (!mongoose.isValidObjectId(id)) return new Response("Recipe not found", { status: 404 });
    filter._id = id;
  } else {
    if (q) filter.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    if (category) filter.categories = category;
  }

  const docs: any[] = await Recipe.find(filter).sort({ createdAt: -1 }).lean();
  if (id && docs.length === 0) return new Response("Recipe not found", { status: 404 });

  const csv = recipesToCsv(
    docs.map((r) => ({
      title: r.title ?? "",
      categories: r.categories ?? [],
      tags: r.tags ?? [],
      ingredients: (r.ingredients ?? []).map((i: any) => ({
        name: i.name ?? "",
        quantity: Number(i.quantity) || 1,
        unit: i.unit ?? "",
      })),
      instructions: r.instructions ?? "",
    }))
  );

  const filename =
    id && docs[0]
      ? `${String(docs[0].title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "recipe"}.csv`
      : "gatherfoods-recipes.csv";

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
