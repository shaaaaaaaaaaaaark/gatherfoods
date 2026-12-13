"use client";
import { useState } from "react";

type Item = { name: string; quantity: number; unit: string; fromRecipes: number };

export default function ShoppingChecklist({ items }: { weekStart: string; items: Item[] }) {
  const [done, setDone] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState(false);

  const toggle = (i: number) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  async function copy() {
    const text = items.map((i) => `- ${i.quantity}${i.unit ? " " + i.unit : ""} ${i.name}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      alert("Could not copy to the clipboard");
    }
  }

  return (
    <div className="stack">
      <div className="row no-print" style={{ justifyContent: "space-between" }}>
        <span className="muted small">{done.size} of {items.length} items checked</span>
        <div className="row">
          <button className="btn btn-outline btn-sm" onClick={copy}>{copied ? "Copied ✓" : "Copy list"}</button>
          <button className="btn btn-sm" onClick={() => window.print()}>Print</button>
        </div>
      </div>
      <div className="card" style={{ padding: 0 }}>
        <ul className="check-list">
          {items.map((it, i) => (
            <li key={`${it.name}|${it.unit}`} className={`check-item ${done.has(i) ? "done" : ""}`}>
              <input id={`i${i}`} type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} />
              <label htmlFor={`i${i}`} className="item-text" style={{ fontWeight: 500, cursor: "pointer" }}>{it.name}</label>
              <span className="muted small">{it.fromRecipes > 1 ? `${it.fromRecipes} recipes` : ""}</span>
              <span className="item-qty">{it.quantity} {it.unit}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="muted small">Items with different units (e.g. "g" and "cup") are listed separately.</p>
    </div>
  );
}
