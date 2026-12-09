import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { adminSandboxMode } from "@/lib/admin/sandbox";

const mimeTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  if (!adminSandboxMode())
    return new NextResponse("Not found", { status: 404 });
  const { file } = await params;
  const safeName = path.basename(file);
  if (safeName !== file || !/^[a-z0-9-]+\.(jpg|jpeg|png|webp)$/i.test(safeName))
    return new NextResponse("Not found", { status: 404 });
  try {
    const bytes = await readFile(
      path.join(process.cwd(), ".local", "article-images", safeName),
    );
    return new NextResponse(bytes, {
      headers: {
        "Content-Type":
          mimeTypes[path.extname(safeName).toLowerCase()] ||
          "application/octet-stream",
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
