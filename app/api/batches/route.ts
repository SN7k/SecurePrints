import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { generateSecureToken } from "@/lib/token";
import { validateFiles, getFileType } from "@/lib/validation";
import { uploadFile } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const rawFiles = formData.getAll("files") as File[];
  const copiesRaw = formData.getAll("copies") as string[];
  const expiresInMinutes = formData.get("expiresInMinutes");
  const autoDeleteOnPrint = formData.get("autoDeleteOnPrint") === "true";

  if (!rawFiles.length) {
    return NextResponse.json({ error: "No files provided" }, { status: 400 });
  }

  const { valid, errors } = validateFiles(rawFiles);
  if (errors.length) {
    return NextResponse.json({ error: errors[0] }, { status: 422 });
  }

  const batchId = crypto.randomUUID();
  const token = generateSecureToken();
  const expiresAt =
    expiresInMinutes
      ? new Date(Date.now() + Number(expiresInMinutes) * 60 * 1000).toISOString()
      : null;

  // Create batch record
  const { error: batchError } = await supabase.from("batches").insert({
    id: batchId,
    user_id: user.id,
    secure_token: token,
    expires_at: expiresAt,
    auto_delete_on_print: autoDeleteOnPrint,
  });

  if (batchError) {
    console.error("Batch insert error:", batchError);
    return NextResponse.json({ error: "Failed to create batch" }, { status: 500 });
  }

  // Upload files and create document records
  const documents: object[] = [];
  for (let i = 0; i < valid.length; i++) {
    const file = valid[i];
    const docId = crypto.randomUUID();
    const fileType = getFileType(file)!;
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
    const filePath = `${user.id}/${batchId}/${docId}.${ext}`;

    const bytes = await file.arrayBuffer();
    try {
      await uploadFile(filePath, Buffer.from(bytes), file.type);
    } catch (err) {
      // Rollback batch
      await supabase.from("batches").delete().eq("id", batchId);
      console.error("Upload error:", err);
      return NextResponse.json({ error: "File upload failed" }, { status: 500 });
    }

    documents.push({
      id: docId,
      batch_id: batchId,
      user_id: user.id,
      original_name: file.name,
      file_path: filePath,
      file_type: fileType,
      file_size: file.size,
      copies: Math.max(1, Math.min(99, Number(copiesRaw[i]) || 1)),
    });
  }

  const { error: docsError } = await supabase.from("documents").insert(documents);
  if (docsError) {
    console.error("Documents insert error:", docsError);
    return NextResponse.json(
      { error: "Failed to save document records" },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { batchId, token, expiresAt },
    { status: 201 }
  );
}
