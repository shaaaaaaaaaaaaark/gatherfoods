import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

const COOKIE_NAME = "session";
const secretKey = () => new TextEncoder().encode(process.env.SESSION_SECRET);

export const hashPassword = (password: string) => bcrypt.hash(password, 10);
export const verifyPassword = (password: string, hash: string) =>
  bcrypt.compare(password, hash);

export async function createSession(userId: string, role: string) {
  const token = await new SignJWT({ userId, role })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secretKey());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return { userId: payload.userId as string, role: payload.role as string };
  } catch {
    return null;
  }
}

// The logged-in user, read fresh from the database (so deactivated users and
// role changes take effect immediately). Returns null when not logged in.
export async function getCurrentUser(): Promise<any | null> {
  const session = await getSession();
  if (!session) return null;
  await connectDB();
  const user = await User.findById(session.userId).select("-passwordHash").lean();
  if (!user || !user.isActive) return null;
  return user;
}

// For pages: send visitors to the login page.
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// For admin pages: regular users go back to their dashboard.
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}

// For API routes: identity comes from the cookie, role and status from the database.
export async function getApiSession() {
  const user = await getCurrentUser();
  if (!user) return null;
  return { userId: String(user._id), role: user.role as string };
}
