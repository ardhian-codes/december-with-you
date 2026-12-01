import { sb } from "../supabase.js";

const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/ogg": "ogg", "audio/wav": "wav" };

/** Kompres foto di browser sebelum upload (sisi terpanjang max 1600px, WebP/JPEG). */
export async function compressImage(file, max = 1600, quality = 0.82) {
  if (!file.type.startsWith("image/")) throw new Error("File harus gambar.");
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, "image/webp", quality));
  return blob || file;
}

export async function upload(bucket, file, folder = "") {
  const type = file.type || "application/octet-stream";
  const ext = EXT[type] || "bin";
  const path = `${folder ? folder + "/" : ""}${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from(bucket).upload(path, file, { contentType: type, cacheControl: "31536000", upsert: false });
  if (error) throw error;
  const { data } = sb.storage.from(bucket).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function remove(bucket, path) {
  if (!path) return;
  const { error } = await sb.storage.from(bucket).remove([path]);
  if (error) throw error;
}
