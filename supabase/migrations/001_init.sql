-- ARGUS Inspection Platform — Initial Schema
-- Run this in your Supabase SQL editor or via the Supabase CLI

-- ─── Organizations ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS organizations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  plan        TEXT NOT NULL DEFAULT 'trial' CHECK (plan IN ('trial', 'pro')),
  trial_ends_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Inspections ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS inspections (
  id              UUID PRIMARY KEY,
  template_id     TEXT NOT NULL,
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data            JSONB NOT NULL DEFAULT '{"results": {}, "notes": "", "metadata": {}}',
  status          TEXT NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft', 'in_progress', 'completed')),
  report_hash     TEXT,
  inspector_name  TEXT,
  signature       TEXT,
  pdf_url         TEXT,
  evaluation      JSONB,
  completed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS inspections_user_id_idx ON inspections(user_id);
CREATE INDEX IF NOT EXISTS inspections_status_idx  ON inspections(status);
CREATE INDEX IF NOT EXISTS inspections_created_idx ON inspections(created_at DESC);

-- ─── Photos ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS photos (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inspection_id   UUID NOT NULL REFERENCES inspections(id) ON DELETE CASCADE,
  field_key       TEXT NOT NULL,
  storage_path    TEXT NOT NULL,
  hash            TEXT NOT NULL,
  uploaded_by     UUID NOT NULL REFERENCES auth.users(id),
  timestamp       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS photos_inspection_id_idx ON photos(inspection_id);

-- ─── UAP Tasks (async evaluation queue — optional) ────────────────────────────

CREATE TABLE IF NOT EXISTS uap_tasks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  inspection_id UUID REFERENCES inspections(id) ON DELETE SET NULL,
  status      TEXT NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'processing', 'complete', 'error')),
  result      JSONB,
  error       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Row Level Security ───────────────────────────────────────────────────────

ALTER TABLE inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos      ENABLE ROW LEVEL SECURITY;
ALTER TABLE uap_tasks   ENABLE ROW LEVEL SECURITY;

-- Inspections: owner has full access; anyone can read completed reports (sharing)
CREATE POLICY "inspections_owner_all"
  ON inspections FOR ALL
  USING (user_id = auth.uid());

CREATE POLICY "inspections_public_read_completed"
  ON inspections FOR SELECT
  USING (status = 'completed');

-- Photos: only owner
CREATE POLICY "photos_owner_all"
  ON photos FOR ALL
  USING (uploaded_by = auth.uid());

-- UAP tasks: only owner
CREATE POLICY "uap_tasks_owner_all"
  ON uap_tasks FOR ALL
  USING (user_id = auth.uid());

-- ─── Storage bucket ───────────────────────────────────────────────────────────
-- Run this in Supabase Dashboard → Storage, OR via the CLI:
--
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('inspection-photos', 'inspection-photos', false);
--
-- CREATE POLICY "photos_owner_upload"
--   ON storage.objects FOR INSERT
--   WITH CHECK (bucket_id = 'inspection-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
--
-- CREATE POLICY "photos_owner_read"
--   ON storage.objects FOR SELECT
--   USING (bucket_id = 'inspection-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
