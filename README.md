# Saruk Dental Care — Full-Stack Website & Clinic Admin Portal

A production-ready full-stack web application for **Saruk Dental Care** (Vadaputhur, Tamil Nadu), built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **shadcn/ui-style components**, **Lucide React**, and **Supabase** (PostgreSQL, Auth, Storage).

## Key Features

- **Public Healthcare Website**: Home, About, Services (+ dynamic `/services/[slug]`), Doctors, Gallery (with category filters & lightbox), Blog (+ dynamic `/blog/[slug]`), Contact (Google Maps + enquiry form), and Appointment Request page.
- **Verified Business Information**: Populated with verified address, Google Plus Code (`R2H9+69 Vadaputhur, Tamil Nadu`), phone (`+91 85080 06117`), working hours (Mon–Sat 9:30 AM–8:30 PM, Sun 9:30 AM–5:30 PM), and Google Rating (`4.9 / 5`, `18` reviews). No fabricated doctor profiles, testimonials, or clinic photos.
- **Online Appointment Request System**: React Hook Form + Zod validation, server-side sanitization, rate limiting, honeypot anti-spam, duplicate-request protection, Supabase storage, and optional staff email/webhook notifications.
- **Protected Admin Dashboard (`/admin/*`)**: Role-based Supabase Auth (`profiles.role = 'admin'`), analytics cards, appointment management, doctor & service management (publish gating), gallery uploads, blog & SEO management, and editable clinic settings.
- **Bilingual Clinic FAQ Assistant**: English & Tamil floating FAQ assistant with safe non-diagnostic medical guardrails, clinic-approved fallback answers, and optional server-side `GEMINI_API_KEY` / `OPENAI_API_KEY` integration.
- **SEO & Performance**: Dynamic `sitemap.xml`, `robots.txt`, Open Graph metadata, canonical URLs, and `Dentist` JSON-LD structured data.

## Local Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

## Supabase Database & Storage Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** and run the migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_storage_buckets.sql`
   - `supabase/seed.sql` (verified clinic defaults + unpublished proposed services)
3. Create your first admin account in **Authentication -> Users**, then promote that user to admin in the SQL Editor:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE email = 'your-admin-email@example.com';
   ```

## Vercel Deployment

1. Push the repository to GitHub.
2. Import the project in Vercel.
3. Add all environment variables from `.env.example` in **Project Settings -> Environment Variables**.
4. Set `NEXT_PUBLIC_SITE_URL` to your production domain (e.g., `https://sarukdentalcare.in`).
5. Deploy!
