import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import NavLinks from "./NavLinks";
import LogoutButton from "./LogoutButton";

export default async function NavBar() {
  const user = await getCurrentUser();
  const links = user
    ? [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/recipes", label: "Recipes" },
        { href: "/planner", label: "Meal Planner" },
        { href: "/shopping-list", label: "Shopping List" },
        { href: "/community", label: "Community" },
        ...(user.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
      ]
    : [];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href={user ? "/dashboard" : "/"} className="brand">
          <span className="brand-mark">🥕</span> GatherFoods
        </Link>
        {user ? <NavLinks links={links} /> : null}
        <div className="nav-right">
          {user ? (
            <>
              <Link href="/profile" className="nav-link">{user.name}</Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link href="/register" className="btn btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
