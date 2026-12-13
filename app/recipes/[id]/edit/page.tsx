import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getCategoryNames } from "@/lib/categories";
import Recipe from "@/models/Recipe";
import RecipeForm from "../../RecipeForm";

export default async function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();

  await connectDB();
  const [r, availableCategories]: [any, string[]] = await Promise.all([
    Recipe.findOne({ _id: id, ownerId: user._id }).lean(),
    getCategoryNames(),
  ]);
  if (!r) notFound();

  const initial = {
    id,
    title: r.title as string,
    categories: (r.categories ?? []) as string[],
    tags: (r.tags ?? []) as string[],
    instructions: r.instructions as string,
    status: (r.status === "draft" ? "draft" : "saved") as "draft" | "saved",
    ingredients: r.ingredients.map((i: any) => ({ name: i.name, quantity: i.quantity, unit: i.unit ?? "" })),
  };

  return (
    <main className="page container" style={{ maxWidth: 760 }}>
      <div className="page-head"><div><h1>{initial.status === "draft" ? "Edit draft" : "Edit recipe"}</h1></div></div>
      <RecipeForm initial={initial} availableCategories={availableCategories} />
    </main>
  );
}
