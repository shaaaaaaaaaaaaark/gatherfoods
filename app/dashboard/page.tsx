import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";
import Link from "next/link";

async function DashboardContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
      <p className="mb-4 text-sm text-gray-600">Role: {user.role}</p>
      <Link href="/recipes" className="underline block mb-4">My recipes</Link>
      <LogoutButton />
    </main>
  );
}

// Suspense is required because this page reads cookies
// (Next.js 16 "Cache Components" mode)
export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <DashboardContent />
    </Suspense>
  );
}