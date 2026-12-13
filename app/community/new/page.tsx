import Link from "next/link";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import Recipe from "@/models/Recipe";
import Post from "@/models/Post";
import ShareForm from "./ShareForm";

export default async function ShareNewPage({ searchParams }: { searchParams: Promise<{ recipe?: string }> }) {
  const user = await requireUser();
  const { recipe } = await searchParams;
  await connectDB();

  const [recipes, posts] = await Promise.all([
    Recipe.find({ ownerId: user._id, status: { $ne: "draft" } }).select("title").sort({ title: 1 }).lean(),
    Post.find({ authorId: user._id }).select("sourceRecipeId").lean(),
  ]);
  const shared = new Set(posts.map((p: any) => String(p.sourceRecipeId)));
  const available = recipes.filter((r: any) => !shared.has(String(r._id))).map((r: any) => ({ id: String(r._id), title: r.title as string }));

  return (
    <main className="page container" style={{ maxWidth: 680 }}>
      <p className="small"><Link href="/community">← Community</Link></p>
      <div className="page-head"><div><h1>Share a recipe</h1><p>Others will be able to heart, rate and comment on it.</p></div></div>
      {available.length === 0 ? (
        <div className="empty">
          <h3>No recipes to share</h3>
          <p>{recipes.length === 0 ? "Create a recipe first." : "You've already shared all your recipes."}</p>
          <Link href="/recipes/new" className="btn">New recipe</Link>
        </div>
      ) : (
        <ShareForm recipes={available} initialRecipeId={available.some((r) => r.id === recipe) ? recipe! : ""} />
      )}
    </main>
  );
}
