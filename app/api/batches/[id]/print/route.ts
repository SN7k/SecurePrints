import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { deleteFiles } from "@/lib/storage";

// POST /api/batches/[id]/print — mark batch as printed; run auto-delete if set
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: token } = await params;

  const supabase = await createServerClient();

  const { data: batch } = await supabase
    .from("batches")
    .select("id, auto_delete_on_print")
    .eq("secure_token", token)
    .eq("is_deleted", false)
    .single();

  if (!batch) {
    return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  }

  // Increment print count on all documents
  await supabase.rpc("increment_print_count", { p_batch_id: batch.id });

  if (batch.auto_delete_on_print) {
    const now = new Date().toISOString();

    const { data: docs } = await supabase
      .from("documents")
      .select("file_path")
      .eq("batch_id", batch.id);

    await supabase
      .from("batches")
      .update({ is_deleted: true, deleted_at: now })
      .eq("id", batch.id);

    await supabase
      .from("documents")
      .update({ is_deleted: true, deleted_at: now })
      .eq("batch_id", batch.id);

    if (docs?.length) {
      await deleteFiles(docs.map((d) => d.file_path)).catch(console.error);
    }

    return NextResponse.json({ printed: true, deleted: true });
  }

  return NextResponse.json({ printed: true, deleted: false });
}
