-- Saruk Dental Care — Initial Seed Data (Idempotent)
-- Verified business settings + 7 centralized dental services + 1 educational blog post.

INSERT INTO public.clinic_settings (
  clinic_name,
  phone,
  whatsapp_number,
  address,
  google_plus_code,
  google_rating,
  google_review_count
)
SELECT
  'Saruk Dental Care',
  '+91 85080 06117',
  '918508006117',
  'Kinathukadavu - Kattampatti Rd, above City Union Bank, near Kumaran Supermarket, Kinathukadavu, Tamil Nadu 642109, India',
  'R2H9+69 Vadaputhur, Tamil Nadu',
  4.9,
  18
WHERE NOT EXISTS (SELECT 1 FROM public.clinic_settings);

-- 7 centralized dental service records
-- All services default to 'pending' and is_featured = FALSE until explicitly
-- approved by clinic admin in /admin/services.
INSERT INTO public.services (
  title,
  slug,
  short_description,
  description,
  overview,
  category,
  image_url,
  image_alt,
  status,
  is_published,
  is_featured,
  benefits,
  faqs,
  display_order
)
VALUES
(
  'General Dental Consultation',
  'general-dental-consultation',
  'In-clinic dental check-up, oral health examination and personalized guidance.',
  'An in-clinic dental consultation includes a thorough visual examination of your teeth and gums, discussion of any symptoms or concerns, and clear guidance on preventive care or next steps before any treatment is performed.',
  'In-clinic dental check-up, oral health examination and personalized guidance.',
  'General Dentistry',
  '/images/services/general-consultation.webp',
  '3D illustration of a white tooth with dental mirror and stethoscope for general dental consultation',
  'pending',
  TRUE,
  FALSE,
  '["Comprehensive visual check-up of teeth and gums", "Plain-language explanation of oral health findings", "Personalized preventive care and follow-up guidance"]'::jsonb,
  '[{"question": "What happens during a first dental consultation?", "answer": "The dentist listens to your concerns, examines your teeth and gums, and clearly explains any recommended next steps before treatment begins."}]'::jsonb,
  1
),
(
  'Root Canal Treatment',
  'root-canal-treatment',
  'Consultations and assessment for tooth pain and possible root canal treatment.',
  'Root canal treatment (endodontic therapy) is a standard dental procedure used to remove inflamed or infected pulp inside a tooth, clean and disinfect the canals, and seal the space to help preserve the natural tooth. Availability is subject to clinic confirmation.',
  'Consultations and assessment for tooth pain and possible root canal treatment.',
  'Endodontics',
  '/images/services/root-canal-treatment.webp',
  '3D cutaway illustration of a white molar tooth showing clean teal root canals',
  'pending',
  TRUE,
  FALSE,
  '["Helps preserve your natural tooth structure", "Addresses pain from deep tooth infection", "Supports normal chewing function after restoration"]'::jsonb,
  '[{"question": "Is a consultation needed first?", "answer": "Yes. A dentist examines the tooth and may recommend an X-ray before confirming whether root canal therapy is appropriate."}]'::jsonb,
  2
),
(
  'Teeth Cleaning',
  'teeth-cleaning',
  'Preventive oral hygiene consultations and scaling and polishing enquiries.',
  'Professional teeth cleaning involves gently removing plaque, tartar (calculus), and surface stains that regular brushing cannot clear, helping support healthy gums and fresh breath. Availability is subject to clinic confirmation.',
  'Preventive oral hygiene consultations and scaling and polishing enquiries.',
  'Preventive Care',
  '/images/services/teeth-cleaning.webp',
  '3D illustration of a sparkling white tooth surrounded by a clean aqua water swirl',
  'pending',
  TRUE,
  FALSE,
  '["Removes hardened tartar build-up", "Supports healthier gums", "Helps identify cavities or gum issues early"]'::jsonb,
  '[{"question": "How often is teeth cleaning recommended?", "answer": "Your dentist can advise an interval suited to your individual gum health during an in-clinic check-up."}]'::jsonb,
  3
),
(
  'Dental Implants',
  'dental-implants',
  'Consultations to discuss tooth replacement suitability and treatment options.',
  'Dental implants are biocompatible posts placed into the jawbone to support replacement crowns, bridges, or dentures where natural teeth are missing. Suitability is evaluated individually based on bone health and overall oral condition.',
  'Consultations to discuss tooth replacement suitability and treatment options.',
  'Restorative Care',
  '/images/services/dental-implants.webp',
  '3D illustration of a white ceramic tooth crown mounted on a brushed titanium implant screw',
  'pending',
  TRUE,
  FALSE,
  '["Replaces missing teeth with stable support", "Helps maintain surrounding tooth alignment", "Custom-matched to natural tooth appearance"]'::jsonb,
  '[{"question": "Is everyone eligible for dental implants?", "answer": "Suitability depends on gum health, jawbone support, and medical history assessed by the dentist."}]'::jsonb,
  4
),
(
  'Braces and Orthodontics',
  'braces-and-orthodontics',
  'Consultations about teeth alignment and orthodontic treatment options.',
  'Orthodontic care uses braces or aligners to gradually guide teeth into healthier alignment, improving bite balance and making daily oral hygiene easier. Availability is subject to clinic confirmation.',
  'Consultations about teeth alignment and orthodontic treatment options.',
  'Orthodontics',
  '/images/services/braces-orthodontics.webp',
  '3D illustration of aligned white teeth with neat silver braces and teal accents',
  'pending',
  TRUE,
  FALSE,
  '["Gradually improves tooth alignment and bite", "Makes crowded teeth easier to clean", "Individualized treatment planning"]'::jsonb,
  '[{"question": "What age can orthodontic evaluation start?", "answer": "Both children and adults can consult a dentist to discuss suitable timing and options."}]'::jsonb,
  5
),
(
  'Tooth Extraction',
  'tooth-extraction',
  'Tooth removal assessment and relevant aftercare guidance.',
  'Tooth extraction is considered when a tooth is severely decayed, fractured, or impacted and cannot be restored predictably. Patient comfort and clear aftercare instructions are prioritized. Availability is subject to clinic confirmation.',
  'Tooth removal assessment and relevant aftercare guidance.',
  'Oral Surgery',
  '/images/services/tooth-extraction.webp',
  '3D illustration of a white molar tooth representing gentle tooth extraction evaluation',
  'pending',
  TRUE,
  FALSE,
  '["Careful evaluation before any removal", "Clear comfort-focused procedure guidance", "Includes practical post-procedure aftercare instructions"]'::jsonb,
  '[{"question": "What happens after an extraction?", "answer": "The dental team provides recovery instructions and discusses suitable replacement options if needed."}]'::jsonb,
  6
),
(
  'Cosmetic Dentistry',
  'cosmetic-dentistry',
  'Consultations about smile appearance and available cosmetic dental options.',
  'Cosmetic dentistry focuses on enhancing the appearance, symmetry, and shade of teeth while respecting underlying dental health. Availability is subject to clinic confirmation.',
  'Consultations about smile appearance and available cosmetic dental options.',
  'Cosmetic Care',
  '/images/services/cosmetic-dentistry.webp',
  '3D illustration of bright white teeth with subtle teal sparkles representing cosmetic dentistry',
  'pending',
  TRUE,
  FALSE,
  '["Addresses chipped, discolored, or uneven teeth", "Tailored to natural facial proportions", "Planned only after ensuring healthy gums and teeth"]'::jsonb,
  '[{"question": "Are cosmetic options discussed during a regular check-up?", "answer": "Yes, you can ask during your consultation so the dentist can explain suitable options."}]'::jsonb,
  7
)
ON CONFLICT (slug) DO NOTHING;

-- Sample educational blog post
INSERT INTO public.blogs (
  title,
  slug,
  excerpt,
  content,
  category,
  meta_title,
  meta_description,
  is_featured,
  is_published,
  published_at
)
VALUES (
  '5 Everyday Habits for Stronger Teeth and Healthier Gums',
  'everyday-habits-for-stronger-teeth-and-gums',
  'Simple, evidence-based daily oral hygiene habits you can follow at home between dental check-ups.',
  E'Consistent daily care is the foundation of lifelong oral health. Here are five practical habits recommended in routine preventive dentistry:\n\n1. Brush twice daily for two full minutes using a soft-bristled toothbrush and fluoride toothpaste.\n2. Clean between teeth once a day using dental floss or interdental brushes to remove plaque where bristles cannot reach.\n3. Rinse with plain water after sugary snacks or acidic beverages before brushing.\n4. Replace your toothbrush every 3 to 4 months, or sooner if bristles fray.\n5. Schedule regular dental check-ups so minor concerns are spotted early.\n\nIf you experience persistent tooth sensitivity, bleeding gums, or pain, please request an appointment with a qualified dentist for an in-person examination.',
  'Preventive Care',
  '5 Everyday Habits for Stronger Teeth and Healthier Gums | Saruk Dental Care',
  'Practical daily brushing, flossing, and preventive dental care tips from Saruk Dental Care in Kinathukadavu.',
  TRUE,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO NOTHING;
