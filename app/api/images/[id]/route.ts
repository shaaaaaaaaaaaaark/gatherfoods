import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Image from "@/models/Image";

type Ctx = { params: Promise<{ id: string }> };

// Images are shown in public community posts, so viewing does not require login.
export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return new Response("Not found", { status: 404 });

  await connectDB();
  const img = await Image.findById(id);
  if (!img) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(img.data), {
    headers: {
      "Content-Type": img.contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
