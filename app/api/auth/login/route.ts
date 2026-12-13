import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { verifyPassword, createSession } from "@/lib/auth";

const schema = z.object({
  email: z.string().trim().toLowerCase(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }
  const { email, password } = parsed.data;

  await connectDB();
  const user = await User.findOne({ email });

  // Same message for every failure so we don't reveal which emails exist
  const invalid = NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  if (!user || !user.isActive) return invalid;
  if (!(await verifyPassword(password, user.passwordHash))) return invalid;

  await createSession(user._id.toString(), user.role);
  return NextResponse.json({ ok: true });
}
