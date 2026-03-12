import { NextResponse } from "next/server";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { deleteFiles } from "@/lib/storage";

// GET /api/history — returns the current user's batch history
export async function GET() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.is_anonymous) {
    return NextResponse.json({ batches: [] });
  }

  const { data: batches, error } = await supabase
    .from("batches")
    .select(
      `
      id,
      secure_token,
      expires_at,
      auto_delete_on_print,
      created_at,
      is_deleted,
      documents (
        id,
        original_name
      )
    `
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("History error:", error);
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }

  // Shape data for the client
  const shaped = (batches ?? []).map((b) => ({
    id: b.id,
    batch_id: b.id,
    secure_token: b.secure_token,
    expires_at: b.expires_at,
    auto_delete_on_print: b.auto_delete_on_print,
    created_at: b.created_at,
    is_deleted: b.is_deleted,
    doc_count: (b.documents as { id: string; original_name: string }[]).length,
    doc_names: (b.documents as { id: string; original_name: string }[]).map(
      (d) => d.original_name
    ),
  }));

  return NextResponse.json({ batches: shaped });
}

export async function DELETE() {
  const supabase = await createServerClient();
  const serviceSupabase = createServiceClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.is_anonymous) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: batches, error: batchError } = await supabase
    .from("batches")
    .select("id")
    .eq("user_id", user.id);

  if (batchError) {
    return NextResponse.json({ error: "Failed to load history" }, { status: 500 });
  }

  const batchIds = (batches ?? []).map((batch) => batch.id);

  if (batchIds.length === 0) {
    return NextResponse.json({ success: true });
  }

  const { data: docs } = await supabase
    .from("documents")
    .select("file_path")
    .in("batch_id", batchIds);

  await serviceSupabase.from("documents").delete().in("batch_id", batchIds);
  await serviceSupabase.from("batches").delete().in("id", batchIds);

  if (docs?.length) {
    await deleteFiles(docs.map((doc) => doc.file_path)).catch(console.error);
  }

  return NextResponse.json({ success: true });
}
