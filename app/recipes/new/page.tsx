import { requireUser } from "@/lib/auth";
import { getCategoryNames } from "@/lib/categories";
import RecipeForm from "../RecipeForm";

export default async function NewRecipePage() {
  await requireUser();
  const availableCategories = await getCategoryNames();

  return (
    <main className="page container" style={{ maxWidth: 760 }}>
      <div className="page-head"><div><h1>New recipe</h1><p>Add the ingredients and steps.</p></div></div>
      <RecipeForm availableCategories={availableCategories} />
    </main>
  );
}
