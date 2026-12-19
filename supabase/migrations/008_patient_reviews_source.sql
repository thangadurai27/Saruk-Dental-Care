-- Saruk Dental Care — Add review source tracking to patient_reviews
-- Migration 008: Adds optional source column ('patient_submitted' | 'clinic_provided')
--
-- Idempotent & non-destructive:
--   - Does NOT delete or overwrite any existing patient_reviews rows.
--   - Safe to execute once or re-run in Supabase SQL Editor.

ALTER TABLE public.patient_reviews
  ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'patient_submitted';

ALTER TABLE public.patient_reviews
  DROP CONSTRAINT IF EXISTS patient_reviews_source_check;

ALTER TABLE public.patient_reviews
  ADD CONSTRAINT patient_reviews_source_check
  CHECK (source IN ('patient_submitted', 'clinic_provided'));

NOTIFY pgrst, 'reload schema';
