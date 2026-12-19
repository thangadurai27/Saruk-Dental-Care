-- Saruk Dental Care — Demo Patient Reviews Support
-- Migration 009: Allows 'demo' source and safe public read of approved demo rows
-- while keeping genuine patient reviews strictly separated.
--
-- Idempotent & non-destructive:
--   - Does NOT delete or overwrite any genuine patient_reviews rows.

ALTER TABLE public.patient_reviews
  ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'patient_submitted';

ALTER TABLE public.patient_reviews
  DROP CONSTRAINT IF EXISTS patient_reviews_source_check;

ALTER TABLE public.patient_reviews
  ADD CONSTRAINT patient_reviews_source_check
  CHECK (source IN ('patient_submitted', 'clinic_provided', 'demo'));

-- Prevent duplicate demo entries by display_name when is_demo = TRUE
CREATE UNIQUE INDEX IF NOT EXISTS idx_patient_reviews_unique_demo_name
  ON public.patient_reviews (display_name)
  WHERE is_demo = TRUE;

-- Allow public visitors to read approved demo rows (clearly labeled as Sample Reviews in UI)
DROP POLICY IF EXISTS "Public can view approved demo reviews" ON public.patient_reviews;
CREATE POLICY "Public can view approved demo reviews"
  ON public.patient_reviews FOR SELECT
  TO anon, authenticated
  USING (
    is_demo = TRUE
    AND status = 'approved'
    AND is_featured = FALSE
  );

-- Seed exactly 5 clearly fictional demo rows if they do not already exist
INSERT INTO public.patient_reviews (
  display_name,
  rating,
  review_text,
  consent_to_publish,
  status,
  source,
  is_featured,
  is_demo
)
SELECT v.display_name, v.rating, v.review_text, FALSE, 'approved', 'demo', FALSE, TRUE
FROM (
  VALUES
    (
      'Demo Patient 1',
      5,
      'Sample review for demonstration only. The clinic environment was clean, calm, and well organized during the consultation.'
    ),
    (
      'Demo Patient 2',
      5,
      'Sample review for demonstration only. The staff explained every step clearly and made the dental checkup comfortable.'
    ),
    (
      'Demo Patient 3',
      4,
      'Sample review for demonstration only. Appointment scheduling was smooth and waiting time was minimal.'
    ),
    (
      'Demo Patient 4',
      5,
      'Sample review for demonstration only. Hygienic clinic setup with friendly staff and clear guidance.'
    ),
    (
      'Demo Patient 5',
      4,
      'Sample review for demonstration only. Overall a pleasant sample experience for website layout preview.'
    )
) AS v(display_name, rating, review_text)
WHERE NOT EXISTS (
  SELECT 1
    FROM public.patient_reviews pr
   WHERE pr.display_name = v.display_name
     AND pr.is_demo = TRUE
);

NOTIFY pgrst, 'reload schema';
