"use client";
import { useState } from "react";

export default function HeartButton({ id, initialCount, initialHearted }: { id: string; initialCount: number; initialHearted: boolean }) {
  const [count, setCount] = useState(initialCount);
  const [hearted, setHearted] = useState(initialHearted);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    // update immediately, then correct with the server's answer
    setHearted(!hearted);
    setCount(count + (hearted ? -1 : 1));
    const res = await fetch(`/api/community/posts/${id}/heart`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setHearted(data.hearted);
      setCount(data.count);
    } else {
      setHearted(hearted);
      setCount(count);
    }
    setBusy(false);
  }

  return (
    <button onClick={toggle} className={`heart ${hearted ? "on" : ""}`} aria-pressed={hearted} aria-label="Heart this recipe">
      <span>{hearted ? "♥" : "♡"}</span> {count}
    </button>
  );
}
