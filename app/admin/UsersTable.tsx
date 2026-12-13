"use client";
import { useState } from "react";
import ToggleActive from "./ToggleActive";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  joined: string;
};

export default function UsersTable({
  users,
  currentAdminId,
}: {
  users: AdminUser[];
  currentAdminId: string;
}) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <div className="stack">
      {msg && <div className={`alert ${msg.ok ? "alert-ok" : "alert-error"}`}>{msg.text}</div>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <span className={`badge ${u.role === "admin" ? "" : "badge-gray"}`}>{u.role}</span>
                </td>
                <td>
                  <span className={`badge ${u.isActive ? "" : "badge-red"}`}>
                    {u.isActive ? "Active" : "Deactivated"}
                  </span>
                </td>
                <td>{u.joined}</td>
                <td>
                  {u.id === currentAdminId ? (
                    <span className="muted small">You</span>
                  ) : (
                    <ToggleActive
                      id={u.id}
                      name={u.name}
                      isActive={u.isActive}
                      onDone={(ok, text) => setMsg({ ok, text })}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
