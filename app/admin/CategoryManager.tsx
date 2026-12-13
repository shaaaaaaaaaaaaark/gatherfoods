"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Cat = { id: string; name: string };

export default function CategoryManager({ initialCategories }: { initialCategories: Cat[] }) {
  const router = useRouter();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMsg({ ok: false, text: data.error ?? "Could not add category" });
      return;
    }
    setNewName("");
    setMsg({ ok: true, text: `Added category "${data.category.name}".` });
    router.refresh();
  }

  async function onSaveEdit(id: string) {
    if (!editName.trim()) return;
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMsg({ ok: false, text: data.error ?? "Could not update category" });
      return;
    }
    setEditingId(null);
    setEditName("");
    setMsg({ ok: true, text: `Updated category to "${data.category.name}".` });
    router.refresh();
  }

  async function onDelete(cat: Cat) {
    if (!confirm(`Delete category "${cat.name}"? It will be removed from any recipes using it.`)) return;
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/admin/categories/${cat.id}`, { method: "DELETE" });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMsg({ ok: false, text: data.error ?? "Could not delete category" });
      return;
    }
    if (editingId === cat.id) setEditingId(null);
    setMsg({ ok: true, text: `Deleted category "${cat.name}".` });
    router.refresh();
  }

  return (
    <div className="stack">
      {msg && <div className={`alert ${msg.ok ? "alert-ok" : "alert-error"}`}>{msg.text}</div>}

      <form onSubmit={onCreate} className="row">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name (e.g. Pasta)"
          maxLength={40}
          style={{ maxWidth: 320 }}
          required
        />
        <button className="btn" disabled={busy}>+ Add category</button>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th style={{ width: 220 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {initialCategories.length === 0 ? (
              <tr>
                <td colSpan={2} className="muted">No categories yet.</td>
              </tr>
            ) : (
              initialCategories.map((c) => (
                <tr key={c.id}>
                  <td>
                    {editingId === c.id ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        maxLength={40}
                        aria-label="Category name"
                      />
                    ) : (
                      <span className="badge">{c.name}</span>
                    )}
                  </td>
                  <td>
                    <div className="row">
                      {editingId === c.id ? (
                        <>
                          <button type="button" className="btn btn-sm" disabled={busy} onClick={() => onSaveEdit(c.id)}>Save</button>
                          <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setEditingId(null)}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            disabled={busy}
                            onClick={() => {
                              setEditingId(c.id);
                              setEditName(c.name);
                              setMsg(null);
                            }}
                          >
                            Rename
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            disabled={busy}
                            onClick={() => onDelete(c)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
