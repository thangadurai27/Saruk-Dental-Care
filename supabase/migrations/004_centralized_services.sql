-- Saruk Dental Care — Corrected, Idempotent, Non-Destructive Schema Migration
-- Safe to run multiple times. Preserves all existing rows, images, ordering,
-- appointments, clinic settings, and RLS policies.
-- Does NOT mark any service as 'available' or 'is_featured' automatically.

BEGIN;

-- ============================================================================
-- 1. EXTEND public.services
-- ============================================================================
ALTER TABLE public.services
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'General Dentistry',
  ADD COLUMN IF NOT EXISTS image_alt TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;

-- Safely normalize any unexpected status values BEFORE adding CHECK constraint
-- (no-op on newly created column where all rows default to 'pending')
UPDATE public.services
SET status = CASE
  WHEN lower(trim(COALESCE(status, ''))) IN ('pending', 'available', 'unavailable')
    THEN lower(trim(status))
  ELSE 'pending'
END
WHERE status IS NULL
   OR status NOT IN ('pending', 'available', 'unavailable');

-- Add CHECK constraint only if not already present
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'services_status_check'
      AND conrelid = 'public.services'::regclass
  ) THEN
    ALTER TABLE public.services
      ADD CONSTRAINT services_status_check
      CHECK (status IN ('pending', 'available', 'unavailable'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_services_status_featured
  ON public.services (status, is_featured, is_published, display_order);

-- Backfill image_alt only where empty; preserves existing images, titles,
-- descriptions, is_published, status ('pending'), is_featured (false), and display_order
UPDATE public.services
SET image_alt = title || ' dental care illustration'
WHERE COALESCE(trim(image_alt), '') = '';

-- ============================================================================
-- 2. EXTEND public.gallery
-- ============================================================================
ALTER TABLE public.gallery
  ADD COLUMN IF NOT EXISTS alt_text TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Attach updated_at trigger only if prerequisite public.set_updated_at() exists
-- and the trigger is not already attached
DO $$
BEGIN
  IF to_regprocedure('public.set_updated_at()') IS NULL THEN
    RAISE NOTICE 'Prerequisite missing: public.set_updated_at() was not found. Skipping set_gallery_updated_at trigger creation.';
  ELSIF NOT EXISTS (
    SELECT 1
    FROM pg_trigger
    WHERE tgname = 'set_gallery_updated_at'
      AND tgrelid = 'public.gallery'::regclass
      AND NOT tgisinternal
  ) THEN
    CREATE TRIGGER set_gallery_updated_at
      BEFORE UPDATE ON public.gallery
      FOR EACH ROW
      EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- Backfill alt_text only where empty (handles row with empty caption safely)
UPDATE public.gallery
SET alt_text = COALESCE(
  NULLIF(trim(caption), ''),
  'Saruk Dental Care ' || lower(category) || ' photograph'
)
WHERE COALESCE(trim(alt_text), '') = '';

-- ============================================================================
-- 3. EXTEND public.clinic_settings (preserves all existing values)
-- ============================================================================
ALTER TABLE public.clinic_settings
  ADD COLUMN IF NOT EXISTS logo_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS logo_original_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS logo_crop JSONB,
  ADD COLUMN IF NOT EXISTS google_review_url TEXT DEFAULT '';

COMMIT;

-- Reload PostgREST schema cache so new columns are visible immediately
NOTIFY pgrst, 'reload schema';
