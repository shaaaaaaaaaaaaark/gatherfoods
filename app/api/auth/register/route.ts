import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { hashPassword, createSession } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { name, email, password } = parsed.data;

  await connectDB();
  if (await User.findOne({ email })) {
    return NextResponse.json({ error: "Email is already registered" }, { status: 409 });
  }

  // role is never taken from the request: new accounts are always regular users
  const user = await User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
  });

  await createSession(user._id.toString(), user.role);
  return NextResponse.json({ ok: true });
}