import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import NavBar from "@/components/NavBar";

export const metadata: Metadata = {
  title: "GatherFoods",
  description: "Save recipes, plan your week, and get a shopping list automatically.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={<div className="navbar" style={{ height: 65 }} />}>
          <NavBar />
        </Suspense>
        {/* pages that read the session cookie are dynamic, so they render inside this boundary */}
        <Suspense fallback={<main className="page container muted">Loading...</main>}>
          {children}
        </Suspense>
        <footer className="footer">
          <div className="container">GatherFoods - community recipe and meal planning</div>
        </footer>
      </body>
    </html>
  );
}
