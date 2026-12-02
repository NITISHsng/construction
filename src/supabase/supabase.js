import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();
export const SUPABASE_BUCKET = (
  import.meta.env.VITE_SUPABASE_BUCKET || "portfolio-media"
).trim();

export const isSupabaseConfigured = () =>
  Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Sanitizes a filename so it is safe for Supabase Storage paths.
 */
function sanitizeFileName(name = "file") {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_");
}

/**
 * Uploads an image or video File directly to Supabase Storage and returns
 * its public URL and storage path.
 */
export async function uploadMediaToSupabase(file, folder = "uploads") {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file."
    );
  }
  if (!file) {
    throw new Error("No file selected for upload.");
  }

  const safeName = sanitizeFileName(file.name);
  const uniquePrefix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const filePath = `${folder}/${uniquePrefix}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(SUPABASE_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || undefined,
    });

  if (uploadError) {
    throw new Error(uploadError.message || "Failed to upload file to Supabase.");
  }

  const { data } = supabase.storage
    .from(SUPABASE_BUCKET)
    .getPublicUrl(filePath);

  if (!data?.publicUrl) {
    throw new Error("Could not retrieve public URL from Supabase Storage.");
  }

  return {
    publicUrl: data.publicUrl,
    storagePath: filePath,
    fileName: file.name,
    mimeType: file.type || "",
  };
}

/**
 * Extracts the bucket-relative storage path from a Supabase public URL
 * if the URL belongs to our configured Supabase bucket.
 */
export function extractSupabasePath(urlOrPath) {
  if (!urlOrPath || typeof urlOrPath !== "string") return null;
  if (!urlOrPath.startsWith("http")) return urlOrPath;

  const marker = `/storage/v1/object/public/${SUPABASE_BUCKET}/`;
  const idx = urlOrPath.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(urlOrPath.slice(idx + marker.length));
}

/**
 * Deletes a previously uploaded file from Supabase Storage (best-effort).
 */
export async function deleteMediaFromSupabase(urlOrPath) {
  if (!supabase) return;
  const path = extractSupabasePath(urlOrPath);
  if (!path) return;

  const { error } = await supabase.storage.from(SUPABASE_BUCKET).remove([path]);
  if (error) {
    console.warn("Failed to remove file from Supabase Storage:", error.message);
  }
}
