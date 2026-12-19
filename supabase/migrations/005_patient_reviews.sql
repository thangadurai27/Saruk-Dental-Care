-- Saruk Dental Care — Patient Review & Testimonial Management System
-- Migration 005 (numbered 005 because 003_image_crop_metadata.sql and
-- 004_centralized_services.sql already exist in this repository).
--
-- Idempotent & non-destructive: safe to execute once or re-run in Supabase SQL Editor.
-- Does NOT insert any sample or fake patient reviews (see 006_patient_reviews_demo_seed.sql
-- if you want the optional 5 clearly-marked DEMO rows for testing).

CREATE TABLE IF NOT EXISTS public.patient_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name TEXT NOT NULL CHECK (char_length(trim(display_name)) BETWEEN 2 AND 80),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT NOT NULL CHECK (char_length(trim(review_text)) BETWEEN 10 AND 1000),
  consent_to_publish BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safely ensure is_demo exists even if an earlier draft of this table was created
ALTER TABLE public.patient_reviews
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE;

-- Enforce that featured reviews must be genuine (non-demo), approved, consented, 4–5★
ALTER TABLE public.patient_reviews
  DROP CONSTRAINT IF EXISTS patient_reviews_featured_requires_eligible;

ALTER TABLE public.patient_reviews
  ADD CONSTRAINT patient_reviews_featured_requires_eligible CHECK (
    is_featured = FALSE
    OR (
      status = 'approved'
      AND rating >= 4
      AND consent_to_publish = TRUE
      AND is_demo = FALSE
    )
  );

-- Indexes for fast public featured reads and admin moderation filters
DROP INDEX IF EXISTS idx_patient_reviews_featured_public;
CREATE INDEX IF NOT EXISTS idx_patient_reviews_featured_public
  ON public.patient_reviews (created_at DESC)
  WHERE status = 'approved'
    AND is_featured = TRUE
    AND rating >= 4
    AND consent_to_publish = TRUE
    AND is_demo = FALSE;

CREATE INDEX IF NOT EXISTS idx_patient_reviews_status_created
  ON public.patient_reviews (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_patient_reviews_is_demo
  ON public.patient_reviews (is_demo, created_at DESC);

-- Reuse existing updated_at trigger helper from 001_initial_schema.sql
DROP TRIGGER IF EXISTS set_patient_reviews_updated_at ON public.patient_reviews;
CREATE TRIGGER set_patient_reviews_updated_at
  BEFORE UPDATE ON public.patient_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Concurrency-safe enforcement: at most 5 genuine featured reviews allowed simultaneously.
-- Uses a transaction-scoped advisory lock inside the non-exposed private schema.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.enforce_max_featured_reviews()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  featured_count INTEGER;
BEGIN
  IF NEW.is_featured = TRUE THEN
    IF NEW.is_demo = TRUE THEN
      RAISE EXCEPTION 'Demo reviews cannot be featured on the public website.'
        USING ERRCODE = '23514';
    END IF;

    IF NEW.status <> 'approved' OR NEW.rating < 4 OR NEW.consent_to_publish <> TRUE THEN
      RAISE EXCEPTION 'Only approved, consented 4 or 5 star reviews can be featured.'
        USING ERRCODE = '23514';
    END IF;

    -- Serialize concurrent feature updates in this transaction
    PERFORM pg_advisory_xact_lock(hashtext('saruk_patient_reviews_featured'));

    SELECT COUNT(*)
      INTO featured_count
      FROM public.patient_reviews
     WHERE is_featured = TRUE
       AND is_demo = FALSE
       AND id IS DISTINCT FROM NEW.id;

    IF featured_count >= 5 THEN
      RAISE EXCEPTION 'A maximum of 5 featured patient reviews can be displayed on the homepage. Unfeature an existing review first.'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.enforce_max_featured_reviews() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.enforce_max_featured_reviews() FROM anon;
GRANT EXECUTE ON FUNCTION private.enforce_max_featured_reviews() TO authenticated, service_role;

DROP TRIGGER IF EXISTS trg_enforce_max_featured_reviews ON public.patient_reviews;
CREATE TRIGGER trg_enforce_max_featured_reviews
  BEFORE INSERT OR UPDATE OF is_featured, status, rating, consent_to_publish, is_demo
  ON public.patient_reviews
  FOR EACH ROW
  EXECUTE FUNCTION private.enforce_max_featured_reviews();

-- ============================================================================
-- EXPLICIT DATA API GRANTS (Least-privilege table access)
-- ============================================================================
REVOKE ALL ON TABLE public.patient_reviews FROM anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.patient_reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.patient_reviews TO authenticated;
GRANT ALL ON TABLE public.patient_reviews TO service_role;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.patient_reviews ENABLE ROW LEVEL SECURITY;

-- Anonymous and signed-in visitors may submit valid pending non-demo reviews only
DROP POLICY IF EXISTS "Public can submit pending patient reviews" ON public.patient_reviews;
CREATE POLICY "Public can submit pending patient reviews"
  ON public.patient_reviews FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND is_featured = FALSE
    AND is_demo = FALSE
    AND consent_to_publish = TRUE
    AND rating BETWEEN 1 AND 5
    AND char_length(trim(display_name)) BETWEEN 2 AND 80
    AND char_length(trim(review_text)) BETWEEN 10 AND 1000
  );

-- Anonymous visitors may ONLY read genuine approved, featured, consented 4–5 star reviews
DROP POLICY IF EXISTS "Public can view approved featured reviews" ON public.patient_reviews;
CREATE POLICY "Public can view approved featured reviews"
  ON public.patient_reviews FOR SELECT
  TO anon, authenticated
  USING (
    status = 'approved'
    AND is_featured = TRUE
    AND is_demo = FALSE
    AND rating >= 4
    AND consent_to_publish = TRUE
  );

-- Authenticated admins (verified via private.is_admin()) can view all submissions (including demo)
DROP POLICY IF EXISTS "Admins can view all patient reviews" ON public.patient_reviews;
CREATE POLICY "Admins can view all patient reviews"
  ON public.patient_reviews FOR SELECT
  TO authenticated
  USING (private.is_admin());

-- Only authenticated admins can moderate reviews
DROP POLICY IF EXISTS "Admins can update patient reviews" ON public.patient_reviews;
CREATE POLICY "Admins can update patient reviews"
  ON public.patient_reviews FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

-- Only authenticated admins can permanently delete reviews
DROP POLICY IF EXISTS "Admins can delete patient reviews" ON public.patient_reviews;
CREATE POLICY "Admins can delete patient reviews"
  ON public.patient_reviews FOR DELETE
  TO authenticated
  USING (private.is_admin());

-- Refresh PostgREST schema cache
NOTIFY pgrst, 'reload schema';
