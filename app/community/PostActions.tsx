"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SaveButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    const res = await fetch(`/api/community/posts/${id}/save`, { method: "POST" });
    const data = await res.json();
    if (res.ok) router.push(`/recipes/${data.id}`);
    else {
      alert(data.error ?? "Could not save the recipe");
      setBusy(false);
    }
  }
  return <button onClick={save} disabled={busy} className="btn">{busy ? "Saving..." : "＋ Save to my recipes"}</button>;
}

export function DeletePostButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function del() {
    if (!confirm("Remove this post and all its comments?")) return;
    setBusy(true);
    const res = await fetch(`/api/community/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/community");
      router.refresh();
    } else {
      alert("Could not remove the post");
      setBusy(false);
    }
  }
  return <button onClick={del} disabled={busy} className="btn btn-danger">Remove post</button>;
}

export function DeleteCommentButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function del() {
    if (!confirm("Delete this comment?")) return;
    setBusy(true);
    const res = await fetch(`/api/community/comments/${id}`, { method: "DELETE" });
    if (!res.ok) alert("Could not delete the comment");
    setBusy(false);
    router.refresh();
  }
  return <button onClick={del} disabled={busy} className="btn btn-ghost btn-sm">Delete</button>;
}
