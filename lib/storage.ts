import { createServiceClient } from "@/lib/supabase/server";
import { STORAGE_BUCKET, SIGNED_URL_EXPIRY_SECONDS } from "./constants";

export async function uploadFile(
  filePath: string,
  data: Buffer,
  contentType: string
): Promise<void> {
  const supabase = createServiceClient();
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, data, { contentType, upsert: false });
  if (error) throw new Error(`Storage upload failed: ${error.message}`);
}

export async function getSignedUrl(
  filePath: string,
  expiresIn = SIGNED_URL_EXPIRY_SECONDS
): Promise<string> {
  const supabase = createServiceClient();
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(filePath, expiresIn);
  if (error || !data) throw new Error(`Signed URL error: ${error?.message}`);
  return data.signedUrl;
}

export async function deleteFiles(filePaths: string[]): Promise<void> {
  if (!filePaths.length) return;
  const supabase = createServiceClient();
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove(filePaths);
  if (error) throw new Error(`Storage delete failed: ${error.message}`);
}
