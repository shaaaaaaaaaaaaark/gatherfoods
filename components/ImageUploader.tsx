"use client";
import { useRef, useState } from "react";

// Uploads images to /api/images right away and reports the saved image ids to the parent form.
export default function ImageUploader({
  ids,
  onChange,
  max = 4,
}: {
  ids: string[];
  onChange: (ids: string[]) => void;
  max?: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, max - ids.length);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    setError("");
    const added: string[] = [];
    for (const file of files) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/images", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) added.push(data.id);
      else setError(data.error ?? "Upload failed");
    }
    onChange([...ids, ...added]);
    setBusy(false);
  }

  return (
    <div className="stack" style={{ marginTop: 0 }}>
      {ids.length > 0 && (
        <div className="thumbs">
          {ids.map((id) => (
            <div key={id} className="thumb">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/images/${id}`} alt="Uploaded" />
              <button type="button" onClick={() => onChange(ids.filter((i) => i !== id))} aria-label="Remove image">✕</button>
            </div>
          ))}
        </div>
      )}
      {ids.length < max && (
        <div>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple hidden onChange={onPick} />
          <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? "Uploading..." : "📷 Add photos"}
          </button>
          <span className="muted small"> JPG, PNG, GIF or WebP, up to 2 MB each ({ids.length}/{max})</span>
        </div>
      )}
      {error && <div className="alert alert-error">{error}</div>}
    </div>
  );
}
