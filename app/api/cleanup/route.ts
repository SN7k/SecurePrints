import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { deleteFiles } from "@/lib/storage";

// GET /api/cleanup — Vercel Cron: purge storage for soft-deleted & expired batches
export async function GET(request: NextRequest) {
  // Protect with cron secret
  const authHeader = request.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const now = new Date().toISOString();

  // Find batches that should be cleaned: is_deleted OR expires_at has passed
  const { data: batches, error } = await supabase
    .from("batches")
    .select("id")
    .or(`is_deleted.eq.true,expires_at.lt.${now}`);

  if (error) {
    console.error("Cleanup query error:", error);
    return NextResponse.json({ error: "DB query failed" }, { status: 500 });
  }

  if (!batches?.length) {
    return NextResponse.json({ purged: 0 });
  }

  const batchIds = batches.map((b) => b.id);

  // Grab file paths for those batches
  const { data: docs } = await supabase
    .from("documents")
    .select("file_path")
    .in("batch_id", batchIds)
    .eq("is_deleted", false);

  const paths = (docs ?? []).map((d) => d.file_path);

  // Soft-delete documents
  await supabase
    .from("documents")
    .update({ is_deleted: true, deleted_at: now })
    .in("batch_id", batchIds);

  // Delete from storage
  if (paths.length) {
    await deleteFiles(paths).catch(console.error);
  }

  return NextResponse.json({ purged: paths.length });
}
