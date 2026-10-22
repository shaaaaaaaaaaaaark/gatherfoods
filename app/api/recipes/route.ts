import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Recipe from "@/models/Recipe";
import { getSession } from "@/lib/auth";
import { recipeSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const parsed = recipeSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await connectDB();
  // ownerId comes from the session, never from the request body
  const recipe = await Recipe.create({ ...parsed.data, ownerId: session.userId });
  return NextResponse.json({ ok: true, id: recipe._id.toString() });
}
