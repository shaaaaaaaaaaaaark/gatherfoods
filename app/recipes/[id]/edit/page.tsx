import { Suspense } from "react";
import mongoose from "mongoose";
import { notFound, redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Recipe from "@/models/Recipe";
import { getCurrentUser } from "@/lib/auth";
import RecipeForm from "../../RecipeForm";

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();

  await connectDB();
  const recipe = await Recipe.findOne({ _id: id, ownerId: user._id }).lean();
  if (!recipe) notFound();

  // Pass only plain values to the client component
  const initial = {
    title: recipe.title as string,
    instructions: recipe.instructions as string,
    ingredients: recipe.ingredients.map((i: { name: string; quantity: number; unit: string }) => ({
      name: i.name,
      quantity: i.quantity,
      unit: i.unit ?? "",
    })),
  };

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold mb-4">Edit recipe</h1>
      <RecipeForm recipeId={id} initial={initial} />
    </main>
  );
}

export default function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <EditContent params={params} />
    </Suspense>
  );
}
