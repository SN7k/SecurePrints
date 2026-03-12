-- ============================================================
-- SecurePrints — Full DB + Storage + RLS setup
-- Run this in: Supabase Dashboard → SQL Editor
-- ============================================================

-- ── 1. Tables ───────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.batches (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  secure_token         TEXT UNIQUE NOT NULL,
  expires_at           TIMESTAMPTZ,
  auto_delete_on_print BOOLEAN NOT NULL DEFAULT false,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_deleted           BOOLEAN NOT NULL DEFAULT false,
  deleted_at           TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.documents (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id      UUID NOT NULL REFERENCES public.batches(id) ON DELETE CASCADE,
  user_id       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  original_name TEXT NOT NULL,
  file_path     TEXT NOT NULL,
  file_type     TEXT NOT NULL CHECK (file_type IN ('pdf', 'image', 'docx')),
  file_size     BIGINT NOT NULL,
  copies        INT NOT NULL DEFAULT 1 CHECK (copies BETWEEN 1 AND 99),
  print_count   INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_deleted    BOOLEAN NOT NULL DEFAULT false,
  deleted_at    TIMESTAMPTZ
);

-- ── 2. Indexes ───────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_batches_user_id      ON public.batches(user_id);
CREATE INDEX IF NOT EXISTS idx_batches_secure_token ON public.batches(secure_token);
CREATE INDEX IF NOT EXISTS idx_batches_expires_at   ON public.batches(expires_at);
CREATE INDEX IF NOT EXISTS idx_documents_batch_id   ON public.documents(batch_id);

-- ── 3. Helper RPC: increment print_count ────────────────────

CREATE OR REPLACE FUNCTION public.increment_print_count(p_batch_id UUID)
RETURNS VOID
LANGUAGE sql
SECURITY DEFINER
AS $$
  UPDATE public.documents
  SET print_count = print_count + 1
  WHERE batch_id = p_batch_id AND is_deleted = false;
$$;

-- ── 4. Row Level Security ────────────────────────────────────

ALTER TABLE public.batches   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Batches: owner can do everything
CREATE POLICY "Owner full access" ON public.batches
  USING (user_id = auth.uid());

-- Batches: anyone (incl. anon) can read by secure_token (for print page)
CREATE POLICY "Public read by token" ON public.batches
  FOR SELECT
  USING (is_deleted = false);

-- Documents: owner can do everything
CREATE POLICY "Owner full access" ON public.documents
  USING (user_id = auth.uid());

-- Documents: anyone can read docs for non-deleted batches (for print page)
CREATE POLICY "Public read via batch" ON public.documents
  FOR SELECT
  USING (
    is_deleted = false
    AND EXISTS (
      SELECT 1 FROM public.batches b
      WHERE b.id = documents.batch_id
        AND b.is_deleted = false
    )
  );

-- ── 5. Storage bucket ────────────────────────────────────────
-- Run this AFTER creating the bucket named "documents" in
-- Storage → New Bucket → Name: "documents" → Private (no public access)

-- Service role (used server-side) bypasses RLS automatically.
-- No public storage policies needed — all access via signed URLs.
