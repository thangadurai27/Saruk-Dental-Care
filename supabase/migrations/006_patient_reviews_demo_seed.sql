-- Saruk Dental Care — Optional Demo Patient Reviews Seed (Testing Only)
-- Prerequisite: run supabase/migrations/005_patient_reviews.sql first.
--
-- Safe & idempotent:
--   - Ensures is_demo column exists (default FALSE) without modifying genuine rows.
--   - Inserts EXACTLY 5 fictional demo rows marked is_demo = TRUE, status = 'pending',
--     consent_to_publish = FALSE, is_featured = FALSE.
--   - Skips any row that already exists (by display_name + is_demo = TRUE).
--   - Demo rows can NEVER appear on the public homepage or be featured.

ALTER TABLE public.patient_reviews
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE;

INSERT INTO public.patient_reviews (
  display_name,
  rating,
  review_text,
  consent_to_publish,
  status,
  is_featured,
  is_demo
)
SELECT v.display_name, v.rating, v.review_text, FALSE, 'pending', FALSE, TRUE
FROM (
  VALUES
    (
      'Demo Patient One',
      5,
      'The clinic environment was clean and welcoming. The staff were friendly and helpful.'
    ),
    (
      'Demo Patient Two',
      5,
      'Had a comfortable experience. The clinic team explained the process clearly.'
    ),
    (
      'Demo Patient Three',
      4,
      'Good overall experience. The staff were polite and the appointment process was smooth.'
    ),
    (
      'Demo Patient Four',
      5,
      'The clinic was neat and the team made me feel comfortable during my visit.'
    ),
    (
      'Demo Patient Five',
      4,
      'A pleasant experience with friendly staff and a welcoming clinic environment.'
    )
) AS v(display_name, rating, review_text)
WHERE NOT EXISTS (
  SELECT 1
    FROM public.patient_reviews pr
   WHERE pr.display_name = v.display_name
     AND pr.is_demo = TRUE
);

-- Verification query (returns the demo count and status breakdown)
SELECT
  COUNT(*) AS total_demo_rows,
  COUNT(*) FILTER (WHERE status = 'pending') AS pending_demo_rows,
  COUNT(*) FILTER (WHERE is_featured = FALSE) AS unfeatured_demo_rows,
  COUNT(*) FILTER (WHERE consent_to_publish = FALSE) AS non_consented_demo_rows
FROM public.patient_reviews
WHERE is_demo = TRUE;

NOTIFY pgrst, 'reload schema';
