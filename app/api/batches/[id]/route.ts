import { NextRequest, NextResponse } from "next/server";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { deleteFiles } from "@/lib/storage";

// GET /api/batches/[id]  — id is the secure_token (for print page access)
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: token } = await params;

  const supabase = await createServerClient();

  const { data: batch, error: batchError } = await supabase
    .from("batches")
    .select("*")
    .eq("secure_token", token)
    .eq("is_deleted", false)
    .single();

  if (batchError || !batch) {
    return NextResponse.json(
      { error: "Secure link not found or already deleted." },
      { status: 404 }
    );
  }

  if (batch.expires_at && new Date(batch.expires_at) < new Date()) {
    return NextResponse.json(
      { error: "This link has expired and files were securely deleted." },
      { status: 410 }
    );
  }

  const { data: documents, error: docsError } = await supabase
    .from("documents")
    .select("id, original_name, file_type, copies")
    .eq("batch_id", batch.id)
    .eq("is_deleted", false);

  if (docsError) {
    return NextResponse.json({ error: "Failed to load documents" }, { status: 500 });
  }

  return NextResponse.json({ batch, documents: documents ?? [] });
}

// DELETE /api/batches/[id]  — id is the batch UUID (manual delete by owner)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: batchId } = await params;
  const purge = new URL(request.url).searchParams.get("purge") === "true";

  const supabase = await createServerClient();
  const serviceSupabase = createServiceClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify ownership
  const { data: batch } = await supabase
    .from("batches")
    .select("id, user_id")
    .eq("id", batchId)
    .eq("user_id", user.id)
    .single();

  if (!batch) {
    return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  }

  // Collect document file paths
  const { data: docs } = await supabase
    .from("documents")
    .select("file_path")
    .eq("batch_id", batchId);

  if (purge) {
    await serviceSupabase.from("documents").delete().eq("batch_id", batchId);
    await serviceSupabase.from("batches").delete().eq("id", batchId);

    if (docs?.length) {
      await deleteFiles(docs.map((d) => d.file_path)).catch(console.error);
    }

    return NextResponse.json({ success: true });
  }

  const now = new Date().toISOString();

  await supabase
    .from("batches")
    .update({ is_deleted: true, deleted_at: now })
    .eq("id", batchId);

  await supabase
    .from("documents")
    .update({ is_deleted: true, deleted_at: now })
    .eq("batch_id", batchId);

  // Delete files from storage
  if (docs?.length) {
    await deleteFiles(docs.map((d) => d.file_path)).catch(console.error);
  }

  return NextResponse.json({ success: true });
}
