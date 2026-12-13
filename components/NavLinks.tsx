"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLinks({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav className="nav-links">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`nav-link ${pathname === l.href || pathname.startsWith(l.href + "/") ? "active" : ""}`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
