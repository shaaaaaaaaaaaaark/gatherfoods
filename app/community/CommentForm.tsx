"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader from "@/components/ImageUploader";

export default function CommentForm({ postId, canRate }: { postId: string; canRate: boolean }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [hover, setHover] = useState(0);
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/community/posts/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, rating, images }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Could not post your comment");
    setText("");
    setRating(null);
    setImages([]);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card form">
      <h3 style={{ margin: 0 }}>Leave a comment</h3>
      {error && <div className="alert alert-error">{error}</div>}
      {canRate && (
        <div className="field">
          <label>Your rating (optional)</label>
          <div className="row" style={{ gap: "0.15rem" }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className={`star-btn ${n <= (hover || rating || 0) ? "on" : ""}`}
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(rating === n ? null : n)}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
              >
                ★
              </button>
            ))}
            {rating && <span className="muted small" style={{ marginLeft: 8 }}>{rating} / 5</span>}
          </div>
        </div>
      )}
      <div className="field">
        <label htmlFor="ctext">Comment</label>
        <textarea id="ctext" style={{ minHeight: 90 }} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} required placeholder="How did it turn out?" />
      </div>
      <ImageUploader ids={images} onChange={setImages} />
      <div><button className="btn" disabled={busy}>{busy ? "Posting..." : "Post comment"}</button></div>
    </form>
  );
}
