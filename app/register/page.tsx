"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.get("name"), email: form.get("email"), password: form.get("password") }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Registration failed");
      setBusy(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="page container">
      <div className="auth-wrap">
        <h1>Create your account</h1>
        <p className="muted" style={{ textAlign: "center" }}>Start planning your meals in minutes.</p>
        <form onSubmit={onSubmit} className="card form">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" type="text" required /></div>
          <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required /></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" minLength={8} required /><span className="small muted">At least 8 characters.</span></div>
          <button className="btn" disabled={busy}>{busy ? "Creating..." : "Sign up"}</button>
        </form>
        <p className="small muted" style={{ textAlign: "center", marginTop: "1rem" }}>
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}
