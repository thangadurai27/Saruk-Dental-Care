-- Saruk Dental Care — Image Crop Metadata & Custom Hero Image Columns

ALTER TABLE public.doctors
  ADD COLUMN IF NOT EXISTS original_image_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS image_crop JSONB;

ALTER TABLE public.gallery
  ADD COLUMN IF NOT EXISTS original_image_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS image_crop JSONB;

ALTER TABLE public.services
  ADD COLUMN IF NOT EXISTS original_image_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS image_crop JSONB;

ALTER TABLE public.blogs
  ADD COLUMN IF NOT EXISTS original_image_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS image_crop JSONB;

ALTER TABLE public.clinic_settings
  ADD COLUMN IF NOT EXISTS hero_image_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS hero_image_original_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS hero_image_crop JSONB;

NOTIFY pgrst, 'reload schema';
