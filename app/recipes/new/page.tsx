import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import RecipeForm from "../RecipeForm";

async function NewRecipeContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold mb-4">New recipe</h1>
      <RecipeForm />
    </main>
  );
}

export default function NewRecipePage() {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <NewRecipeContent />
    </Suspense>
  );
}
