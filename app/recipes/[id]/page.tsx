import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import Recipe from "@/models/Recipe";
import Post from "@/models/Post";
import DeleteButton from "./DeleteButton";

export default async function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();

  await connectDB();
  const recipe: any = await Recipe.findOne({ _id: id, ownerId: user._id }).lean();
  if (!recipe) notFound();
  const isDraft = recipe.status === "draft";
  const sharedPost: any = isDraft
    ? null
    : await Post.findOne({ authorId: user._id, sourceRecipeId: id }).select("_id").lean();

  return (
    <main className="page container" style={{ maxWidth: 760 }}>
      <p className="small"><Link href="/recipes">← All recipes</Link></p>
      <div className="page-head">
        <div className="row">
          <h1>{recipe.title}</h1>
          {isDraft && <span className="badge badge-gray">Draft</span>}
        </div>
        <div className="row no-print">
          {!isDraft && (
            sharedPost ? (
              <Link href={`/community/${sharedPost._id}`} className="btn btn-outline">Shared ✓ View post</Link>
            ) : (
              <Link href={`/community/new?recipe=${id}`} className="btn btn-outline">Share to community</Link>
            )
          )}
          <a href={`/api/recipes/export?id=${id}`} className="btn btn-outline" download>Export CSV</a>
          <Link href={`/recipes/${id}/edit`} className="btn btn-outline">{isDraft ? "Edit / Save" : "Edit"}</Link>
          <DeleteButton id={id} />
        </div>
      </div>

      {((recipe.categories ?? []).length > 0 || (recipe.tags ?? []).length > 0) && (
        <div className="row" style={{ gap: "0.4rem", marginBottom: "1rem" }}>
          {(recipe.categories ?? []).map((c: string) => <span key={c} className="badge">{c}</span>)}
          {(recipe.tags ?? []).map((t: string) => <span key={t} className="badge badge-gray">#{t}</span>)}
        </div>
      )}

      <div className="card stack">
        <div>
          <h2>Ingredients</h2>
          <ul className="ing-list">
            {recipe.ingredients.map((i: any, k: number) => (
              <li key={k}><strong>{i.quantity} {i.unit}</strong> {i.name}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Instructions</h2>
          <p className="instructions">{recipe.instructions}</p>
        </div>
      </div>
    </main>
  );
}
