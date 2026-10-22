import { Suspense } from "react";
import Link from "next/link";
import mongoose from "mongoose";
import { notFound, redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Recipe from "@/models/Recipe";
import { getCurrentUser } from "@/lib/auth";
import DeleteButton from "./DeleteButton";

async function RecipeView({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();

  await connectDB();
  // Ownership check: another user's recipe is treated as "not found"
  const recipe = await Recipe.findOne({ _id: id, ownerId: user._id }).lean();
  if (!recipe) notFound();

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold mb-4">{recipe.title}</h1>

      <h2 className="font-semibold">Ingredients</h2>
      <ul className="list-disc ml-6 mb-4">
        {recipe.ingredients.map((ing: { name: string; quantity: number; unit: string }, i: number) => (
          <li key={i}>
            {ing.quantity} {ing.unit} {ing.name}
          </li>
        ))}
      </ul>

      <h2 className="font-semibold">Instructions</h2>
      <p className="whitespace-pre-wrap mb-6">{recipe.instructions}</p>

      <div className="flex gap-2 items-center">
        <Link href={`/recipes/${id}/edit`} className="border px-3 py-1 rounded">Edit</Link>
        <DeleteButton id={id} />
        <Link href="/recipes" className="underline text-sm ml-auto">← All recipes</Link>
      </div>
    </main>
  );
}

export default function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <RecipeView params={params} />
    </Suspense>
  );
}
