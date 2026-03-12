import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { getSignedUrl } from "@/lib/storage";

// GET /api/batches/[id]/preview/[docId]
// Returns a short-lived signed URL — never exposes raw storage path to client
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; docId: string }> }
) {
  const { id: token, docId } = await params;

  const supabase = await createServerClient();

  // Verify batch is valid and not expired/deleted
  const { data: batch } = await supabase
    .from("batches")
    .select("id, expires_at, is_deleted")
    .eq("secure_token", token)
    .eq("is_deleted", false)
    .single();

  if (!batch) {
    return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  }

  if (batch.expires_at && new Date(batch.expires_at) < new Date()) {
    return NextResponse.json({ error: "Link expired" }, { status: 410 });
  }

  // Fetch document
  const { data: doc } = await supabase
    .from("documents")
    .select("file_path")
    .eq("id", docId)
    .eq("batch_id", batch.id)
    .eq("is_deleted", false)
    .single();

  if (!doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  try {
    const signedUrl = await getSignedUrl(doc.file_path, 120);
    return NextResponse.json({ signedUrl });
  } catch {
    return NextResponse.json(
      { error: "Could not generate signed URL" },
      { status: 500 }
    );
  }
}
