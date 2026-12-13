import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Image from "@/models/Image";
import { getApiSession } from "@/lib/auth";

const MAX_BYTES = 2 * 1024 * 1024;

// Work out the real type from the file's first bytes instead of trusting the browser.
// (SVG is deliberately not allowed - it can contain scripts.)
function detectType(b: Buffer): string | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.length > 6 && b.subarray(0, 4).toString("ascii") === "GIF8") return "image/gif";
  if (b.length > 12 && b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

export async function POST(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  let file: FormDataEntryValue | null;
  try {
    file = (await req.formData()).get("file");
  } catch {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }
  if (!(file instanceof File)) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Image must be 2 MB or smaller" }, { status: 400 });

  const buf = Buffer.from(await file.arrayBuffer());
  const contentType = detectType(buf);
  if (!contentType) return NextResponse.json({ error: "Only JPG, PNG, GIF or WebP images are allowed" }, { status: 400 });

  await connectDB();
  const img = await Image.create({ ownerId: session.userId, contentType, data: buf });
  return NextResponse.json({ ok: true, id: String(img._id) });
}
