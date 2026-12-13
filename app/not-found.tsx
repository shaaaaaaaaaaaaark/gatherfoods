import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page container" style={{ textAlign: "center", paddingTop: "4rem" }}>
      <h1>Page not found</h1>
      <p className="muted">We couldn't find what you were looking for.</p>
      <Link href="/" className="btn">Back to home</Link>
    </main>
  );
}
