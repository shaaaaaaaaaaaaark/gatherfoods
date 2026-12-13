import Link from "next/link";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import Post from "@/models/Post";
import { getCategoryNames } from "@/lib/categories";
import { nameMap, statsFor } from "@/lib/community";
import Stars from "@/components/Stars";

type SP = { q?: string; category?: string; sort?: string };

export default async function CommunityPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireUser();
  const { q, category, sort } = await searchParams;
  const top = sort === "top";

  await connectDB();
  const categories = await getCategoryNames();
  const filter: Record<string, unknown> = {};
  if (q?.trim()) filter.title = { $regex: q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  if (category && categories.includes(category)) filter.categories = category;

  let posts: any[] = await Post.find(filter).sort({ createdAt: -1 }).limit(60).lean();
  if (top) posts.sort((a, b) => b.hearts.length - a.hearts.length);

  const [names, stats] = await Promise.all([nameMap(posts.map((p) => p.authorId)), statsFor(posts.map((p) => p._id))]);

  const href = (over: Partial<SP>) => {
    const p = new URLSearchParams();
    const merged = { q, category, sort, ...over };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/community?${s}` : "/community";
  };

  return (
    <main className="page container">
      <div className="page-head">
        <div><h1>Community</h1><p>Recipes shared by other home cooks. Share yours from any recipe page.</p></div>
        <Link href="/community/new" className="btn">+ Share a recipe</Link>
      </div>

      <form className="row no-print" style={{ marginBottom: "0.9rem" }}>
        <input type="text" name="q" defaultValue={q ?? ""} placeholder="Search shared recipes..." style={{ maxWidth: 340 }} />
        {category && <input type="hidden" name="category" value={category} />}
        {top && <input type="hidden" name="sort" value="top" />}
        <button className="btn btn-outline">Search</button>
      </form>

      <div className="row no-print" style={{ marginBottom: "0.75rem" }}>
        <Link href={href({ sort: undefined })} className={`chip ${!top ? "on" : ""}`}>Newest</Link>
        <Link href={href({ sort: "top" })} className={`chip ${top ? "on" : ""}`}>Most hearted</Link>
      </div>
      <div className="row no-print" style={{ marginBottom: "1.5rem" }}>
        <Link href={href({ category: undefined })} className={`chip ${!category ? "on" : ""}`}>All</Link>
        {categories.map((c) => (
          <Link key={c} href={href({ category: c })} className={`chip ${category === c ? "on" : ""}`}>{c}</Link>
        ))}
      </div>

      {posts.length === 0 ? (
        <div className="empty">
          <h3>Nothing here yet</h3>
          <p>Be the first to share a recipe with the community.</p>
          <Link href="/community/new" className="btn">Share a recipe</Link>
        </div>
      ) : (
        <div className="grid grid-3">
          {posts.map((p) => {
            const s = stats.get(String(p._id));
            return (
              <Link key={String(p._id)} href={`/community/${p._id}`} className="card card-link post-card">
                {p.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="post-cover" src={`/api/images/${p.images[0]}`} alt="" />
                ) : (
                  <div className="post-cover placeholder">🍲</div>
                )}
                <h3>{p.title}</h3>
                <p className="muted small" style={{ marginBottom: "0.5rem" }}>by {names.get(String(p.authorId)) ?? "Unknown"}</p>
                <div className="row" style={{ marginBottom: "0.5rem", gap: "0.35rem" }}>
                  {p.categories.slice(0, 3).map((c: string) => <span key={c} className="badge">{c}</span>)}
                </div>
                <div className="row small muted" style={{ justifyContent: "space-between" }}>
                  <span>♥ {p.hearts.length} &nbsp; 💬 {s?.comments ?? 0}</span>
                  {s?.ratings ? <span><Stars value={s.average} size="0.9rem" /> {s.average}</span> : <span>No ratings yet</span>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
