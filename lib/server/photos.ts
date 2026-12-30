import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { UPLOADS_DIR, newId } from "./store";

/*
 * Owner photo uploads. Each one is turned upright, shrunk to at most
 * 2000px on its longest side and saved as WebP in the data folder
 * (DATA_DIR/uploads), then served from /media/<file>. Phone photos of
 * 5–10 MB end up around 200–500 KB.
 */

const MAX_BYTES = 15 * 1024 * 1024;

export async function storePhoto(file: File): Promise<{ id: string; url: string; width: number; height: number }> {
  if (file.size > MAX_BYTES) throw new Error("too-big");
  const input = Buffer.from(await file.arrayBuffer());
  let image: ReturnType<typeof sharp>;
  try {
    image = sharp(input, { failOn: "error", limitInputPixels: 64_000_000 }).rotate();
    const meta = await image.metadata();
    if (!meta.width || !meta.height || !["jpeg", "png", "webp"].includes(meta.format ?? "")) throw new Error();
  } catch {
    throw new PhotoError("That file isn't a photo we can read. Use a JPG, PNG or WebP photo.");
  }
  const id = newId();
  const name = `${id}.webp`;
  const output = await image
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, name), output.data);
  return { id, url: `/media/${name}`, width: output.info.width, height: output.info.height };
}

export async function deletePhotoFile(url: string): Promise<void> {
  const name = url.replace(/^\/media\//, "");
  if (!/^[\w-]+\.webp$/.test(name)) return;
  try {
    await fs.unlink(path.join(UPLOADS_DIR, name));
  } catch {
    // Already gone.
  }
}

export class PhotoError extends Error {}
