import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { currentAdmin, hasPermission, type AdminPermission } from "@/lib/admin-session";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/bmp": "bmp",
};

function isMatchingImage(bytes: Buffer, contentType: string): boolean {
  if (contentType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === "image/png") {
    return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (contentType === "image/gif") {
    return ["GIF87a", "GIF89a"].includes(bytes.subarray(0, 6).toString("ascii"));
  }
  if (contentType === "image/webp") {
    return (
      bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
      bytes.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (contentType === "image/bmp") {
    return bytes.subarray(0, 2).toString("ascii") === "BM";
  }
  if (contentType === "image/avif") {
    return (
      bytes.subarray(4, 8).toString("ascii") === "ftyp" &&
      ["avif", "avis"].includes(bytes.subarray(8, 12).toString("ascii"))
    );
  }
  return false;
}

export async function POST(request: Request) {
  const identity = await currentAdmin();
  if (!identity) {
    return NextResponse.json({ error: "Sign in to upload images." }, { status: 401 });
  }

  const imagePermissions: AdminPermission[] = [
    "catalogue.manage",
    "training.manage",
    "rental.manage",
    "content.manage",
  ];
  const canManageImages = imagePermissions.some((permission) =>
    hasPermission(identity, permission),
  );
  if (!canManageImages) {
    return NextResponse.json({ error: "You do not have permission to upload catalogue images." }, { status: 403 });
  }

  const data = await request.formData();
  const file = data.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose an image file to upload." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Images must be between 1 byte and 8 MB." }, { status: 400 });
  }

  const extension = IMAGE_TYPES[file.type];
  if (!extension) {
    return NextResponse.json(
      { error: "Use a JPEG, PNG, GIF, WebP, AVIF or BMP image. SVG files are not accepted." },
      { status: 415 },
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!isMatchingImage(bytes, file.type)) {
    return NextResponse.json({ error: "The uploaded file is not a valid image of that type." }, { status: 415 });
  }

  const filename = `${randomBytes(16).toString("hex")}.${extension}`;
  const directory = path.join(process.cwd(), "uploads", "catalogue");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), bytes, { flag: "wx" });

  return NextResponse.json({ url: `/api/catalogue-images/${filename}` });
}
