-- Saruk Dental Care — Supabase Storage Bucket & Policies

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'clinic-media',
  'clinic-media',
  true,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for published clinic media (also satisfies Storage upsert SELECT requirement)
DROP POLICY IF EXISTS "Public can view clinic media" ON storage.objects;
CREATE POLICY "Public can view clinic media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'clinic-media');

-- Admin-only upload, update, and delete via private.is_admin()
DROP POLICY IF EXISTS "Admins can upload clinic media" ON storage.objects;
CREATE POLICY "Admins can upload clinic media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'clinic-media' AND private.is_admin());

DROP POLICY IF EXISTS "Admins can update clinic media" ON storage.objects;
CREATE POLICY "Admins can update clinic media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'clinic-media' AND private.is_admin())
  WITH CHECK (bucket_id = 'clinic-media' AND private.is_admin());

DROP POLICY IF EXISTS "Admins can delete clinic media" ON storage.objects;
CREATE POLICY "Admins can delete clinic media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'clinic-media' AND private.is_admin());
