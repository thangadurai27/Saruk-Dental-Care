-- Saruk Dental Care — Allow any approved, consented, non-demo review to be featured
-- Migration 007: Removes the 4–5 star restriction on featuring approved patient reviews
-- while preserving all moderation, consent, non-demo, RLS, and max-5-featured safeguards.
--
-- Idempotent & non-destructive:
--   - Does NOT delete or overwrite any existing patient_reviews rows.
--   - Safe to execute once or re-run in Supabase SQL Editor.

-- 1. Ensure required columns exist (safe no-op if already present)
ALTER TABLE public.patient_reviews
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.patient_reviews
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Update eligibility check constraint: any approved, consented, non-demo review may be featured
ALTER TABLE public.patient_reviews
  DROP CONSTRAINT IF EXISTS patient_reviews_featured_requires_eligible;

ALTER TABLE public.patient_reviews
  ADD CONSTRAINT patient_reviews_featured_requires_eligible CHECK (
    is_featured = FALSE
    OR (
      status = 'approved'
      AND consent_to_publish = TRUE
      AND is_demo = FALSE
    )
  );

-- 3. Update partial index for fast public featured reads
DROP INDEX IF EXISTS idx_patient_reviews_featured_public;
CREATE INDEX IF NOT EXISTS idx_patient_reviews_featured_public
  ON public.patient_reviews (created_at DESC)
  WHERE status = 'approved'
    AND is_featured = TRUE
    AND consent_to_publish = TRUE
    AND is_demo = FALSE;

-- 4. Update trigger function to enforce approved + consented + non-demo + max 5 featured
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

    IF NEW.status <> 'approved' OR NEW.consent_to_publish <> TRUE THEN
      RAISE EXCEPTION 'Only approved, consented reviews can be featured.'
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

-- 5. Update public SELECT RLS policy to allow any approved, featured, consented, non-demo review
DROP POLICY IF EXISTS "Public can view approved featured reviews" ON public.patient_reviews;
CREATE POLICY "Public can view approved featured reviews"
  ON public.patient_reviews FOR SELECT
  TO anon, authenticated
  USING (
    status = 'approved'
    AND is_featured = TRUE
    AND is_demo = FALSE
    AND consent_to_publish = TRUE
  );

-- 6. Ensure admin-only RLS policies remain strictly enforced
DROP POLICY IF EXISTS "Admins can view all patient reviews" ON public.patient_reviews;
CREATE POLICY "Admins can view all patient reviews"
  ON public.patient_reviews FOR SELECT
  TO authenticated
  USING (private.is_admin());

DROP POLICY IF EXISTS "Admins can update patient reviews" ON public.patient_reviews;
CREATE POLICY "Admins can update patient reviews"
  ON public.patient_reviews FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admins can delete patient reviews" ON public.patient_reviews;
CREATE POLICY "Admins can delete patient reviews"
  ON public.patient_reviews FOR DELETE
  TO authenticated
  USING (private.is_admin());

-- Refresh PostgREST schema cache
NOTIFY pgrst, 'reload schema';
