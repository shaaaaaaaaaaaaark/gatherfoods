import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { getApiSession, hashPassword, verifyPassword } from "@/lib/auth";
import { profileSchema } from "@/lib/validation";

export async function PATCH(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const parsed = profileSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { name, currentPassword, newPassword } = parsed.data;

  await connectDB();
  const user = await User.findById(session.userId);
  if (!user) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  user.name = name;
  if (newPassword) {
    if (!currentPassword || !(await verifyPassword(currentPassword, user.passwordHash))) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
    }
    user.passwordHash = await hashPassword(newPassword);
  }
  await user.save();
  return NextResponse.json({ ok: true });
}
