import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { adminSandboxMode } from "./sandbox";
import { createSupabaseAdmin } from "@/lib/supabase/server";

const imageTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function saveProfileImage(file: File, ownerKey: string) {
  const extension = imageTypes[file.type];
  if (!extension) throw new Error("Profile photos must be JPG, PNG, or WebP files.");
  if (file.size > 5 * 1024 * 1024) throw new Error("The profile photo must be 5 MB or smaller.");

  const safeOwner = ownerKey.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "profile";
  const filename = `${safeOwner}-${crypto.randomUUID()}.${extension}`;
  const bytes = new Uint8Array(await file.arrayBuffer());

  if (adminSandboxMode()) {
    const directory = path.join(process.cwd(), ".local", "profile-images");
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), bytes, { mode: 0o600 });
    return `/api/profile-images/${filename}`;
  }

  const db = createSupabaseAdmin();
  if (!db) throw new Error("Profile photo storage is not configured.");
  const bucketName = "profile-images";
  const { data: bucket } = await db.storage.getBucket(bucketName);
  if (!bucket) {
    const { error: bucketError } = await db.storage.createBucket(bucketName, {
      public: true,
      fileSizeLimit: 5 * 1024 * 1024,
      allowedMimeTypes: Object.keys(imageTypes),
    });
    if (bucketError) throw new Error("Profile photo storage could not be prepared.");
  }
  const { error } = await db.storage.from(bucketName).upload(filename, bytes, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error("The profile photo could not be uploaded.");
  return db.storage.from(bucketName).getPublicUrl(filename).data.publicUrl;
}
