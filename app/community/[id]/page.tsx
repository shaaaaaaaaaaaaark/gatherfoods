import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import Post from "@/models/Post";
import Comment from "@/models/Comment";
import { nameMap, statsFor } from "@/lib/community";
import Stars from "@/components/Stars";
import HeartButton from "../HeartButton";
import CommentForm from "../CommentForm";
import { SaveButton, DeletePostButton, DeleteCommentButton } from "../PostActions";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();

  await connectDB();
  const post: any = await Post.findById(id).lean();
  if (!post) notFound();
  const comments: any[] = await Comment.find({ postId: id }).sort({ createdAt: -1 }).lean();

  const [names, stats] = await Promise.all([
    nameMap([post.authorId, ...comments.map((c) => c.authorId)]),
    statsFor([post._id]),
  ]);
  const s = stats.get(id);

  const me = String(user._id);
  const isAuthor = String(post.authorId) === me;
  const isAdmin = user.role === "admin";
  const alreadyRated = comments.some((c) => String(c.authorId) === me && c.rating);
  const hearted = post.hearts.some((h: any) => String(h) === me);

  return (
    <main className="page container" style={{ maxWidth: 800 }}>
      <p className="small"><Link href="/community">← Community</Link></p>

      <div className="page-head">
        <div>
          <h1>{post.title}</h1>
          <p>by {names.get(String(post.authorId)) ?? "Unknown"} · {new Date(post.createdAt).toISOString().slice(0, 10)}</p>
        </div>
        <div className="row no-print">
          <HeartButton id={id} initialCount={post.hearts.length} initialHearted={hearted} />
          {!isAuthor && <SaveButton id={id} />}
          {(isAuthor || isAdmin) && <DeletePostButton id={id} />}
        </div>
      </div>

      <div className="row" style={{ marginBottom: "1rem", gap: "0.4rem" }}>
        {post.categories.map((c: string) => <span key={c} className="badge">{c}</span>)}
        {s?.ratings ? (
          <span style={{ marginLeft: "0.5rem" }}><Stars value={s.average} /> <strong>{s.average}</strong> <span className="muted small">({s.ratings} {s.ratings === 1 ? "rating" : "ratings"})</span></span>
        ) : (
          <span className="muted small" style={{ marginLeft: "0.5rem" }}>No ratings yet</span>
        )}
      </div>

      {post.images.length > 0 && (
        <div className="gallery" style={{ marginBottom: "1rem" }}>
          {post.images.map((img: any) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={String(img)} src={`/api/images/${img}`} alt={post.title} />
          ))}
        </div>
      )}

      <div className="card stack">
        {post.description && <p style={{ margin: 0 }}>{post.description}</p>}
        <div>
          <h2>Ingredients</h2>
          <ul className="ing-list">
            {post.ingredients.map((i: any, k: number) => <li key={k}><strong>{i.quantity} {i.unit}</strong> {i.name}</li>)}
          </ul>
        </div>
        <div><h2>Instructions</h2><p className="instructions">{post.instructions}</p></div>
      </div>

      <h2 style={{ marginTop: "2rem" }}>Comments ({comments.length})</h2>
      <div className="stack">
        <CommentForm postId={id} canRate={!isAuthor && !alreadyRated} />
        {comments.length === 0 && <p className="muted">No comments yet. Be the first!</p>}
        {comments.map((c) => (
          <div key={String(c._id)} className="card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <strong>{names.get(String(c.authorId)) ?? "Unknown"}</strong>{" "}
                <span className="muted small">{new Date(c.createdAt).toISOString().slice(0, 10)}</span>
              </div>
              {(String(c.authorId) === me || isAdmin) && <DeleteCommentButton id={String(c._id)} />}
            </div>
            {c.rating && <div style={{ margin: "0.2rem 0" }}><Stars value={c.rating} /></div>}
            <p style={{ margin: "0.3rem 0 0", whiteSpace: "pre-wrap" }}>{c.text}</p>
            {c.images.length > 0 && (
              <div className="gallery" style={{ marginTop: "0.75rem" }}>
                {c.images.map((img: any) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={String(img)} src={`/api/images/${img}`} alt="Review photo" />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
