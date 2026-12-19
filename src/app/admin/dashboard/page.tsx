import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FileText,
  Images,
  LayoutGrid,
  MessageSquareQuote,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ClinicInformationCard } from "@/components/admin/ClinicInformationCard";
import { ContentOverviewCard } from "@/components/admin/ContentOverviewCard";
import { QuickActions } from "@/components/admin/QuickActions";
import { RecentAppointmentsTable } from "@/components/admin/RecentAppointmentsTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  ADMIN_TABLE_HEAD_ROW_CLASS,
  ADMIN_TABLE_TD_CLASS,
  ADMIN_TABLE_TH_CLASS,
  AdminBanner,
  ContentCard,
  EmptyState,
  StatCard,
} from "@/components/admin/ui";
import { DEFAULT_CLINIC_SETTINGS } from "@/config/clinic";
import { normalizeService } from "@/lib/services";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";
import type {
  Appointment,
  BlogPost,
  ClinicSettings,
  Doctor,
  GalleryItem,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) {
    redirect("/admin/login");
  }

  const supabase = await createClient();
  const [apptRes, svcRes, docRes, galRes, blogRes, revRes, settingsRes] = await Promise.all([
    supabase
      .from("appointments")
      .select("id, patient_name, phone, preferred_date, preferred_time, service_interest, status, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("services")
      .select("id, title, category, status, is_published, display_order")
      .order("display_order", { ascending: true }),
    supabase.from("doctors").select("id, is_active"),
    supabase.from("gallery").select("id, is_published"),
    supabase.from("blogs").select("id, is_published"),
    supabase
      .from("patient_reviews")
      .select("id, status, is_featured, is_demo"),
    supabase
      .from("clinic_settings")
      .select("clinic_name, address, phone, whatsapp_number, opening_hours")
      .limit(1)
      .maybeSingle(),
  ]);

  const appointments = (apptRes.data || []) as Appointment[];
  const services = (svcRes.data || []).map((row) =>
    normalizeService(row as Record<string, unknown>)
  );
  const doctors = (docRes.data || []) as Pick<Doctor, "id" | "is_active">[];
  const gallery = (galRes.data || []) as Pick<GalleryItem, "id" | "is_published">[];
  const blogs = (blogRes.data || []) as Pick<BlogPost, "id" | "is_published">[];

  const settings: ClinicSettings = settingsRes.data
    ? {
        ...DEFAULT_CLINIC_SETTINGS,
        ...settingsRes.data,
        opening_hours: {
          ...DEFAULT_CLINIC_SETTINGS.opening_hours,
          ...(settingsRes.data.opening_hours ?? {}),
        },
        social_links: DEFAULT_CLINIC_SETTINGS.social_links,
      }
    : DEFAULT_CLINIC_SETTINGS;

  const totalAppts = appointments.length;
  const pendingAppts = appointments.filter((a) => a.status === "pending").length;
  const confirmedAppts = appointments.filter((a) => a.status === "confirmed").length;
  const recentAppts = appointments.slice(0, 5);

  const publishedServices = services.filter((s) => s.is_published).length;
  const availableServices = services.filter((s) => s.status === "available").length;
  const pendingServices = services.filter((s) => s.status === "pending").length;

  const activeDoctors = doctors.filter((d) => d.is_active).length;
  const publishedGallery = gallery.filter((g) => g.is_published).length;
  const publishedBlogs = blogs.filter((b) => b.is_published).length;

  const genuineReviews = (revRes.data || []).filter((r) => !r.is_demo);
  const pendingReviews = genuineReviews.filter((r) => r.status === "pending").length;
  const approvedReviews = genuineReviews.filter((r) => r.status === "approved").length;
  const featuredReviews = genuineReviews.filter((r) => r.is_featured).length;

  const loadErrors = [
    apptRes.error && `Appointments (${apptRes.error.code || "DB_ERROR"})`,
    svcRes.error && `Services (${svcRes.error.code || "DB_ERROR"})`,
    docRes.error && `Doctors (${docRes.error.code || "DB_ERROR"})`,
    galRes.error && `Gallery (${galRes.error.code || "DB_ERROR"})`,
    blogRes.error && `Blog (${blogRes.error.code || "DB_ERROR"})`,
    settingsRes.error && `Settings (${settingsRes.error.code || "DB_ERROR"})`,
  ].filter(Boolean);

  return (
    <AdminShell
      userEmail={auth.user?.email}
      title="Dashboard"
      description="Overview of your clinic website and appointment activity."
    >
      <div className="space-y-6">
        {loadErrors.length > 0 && (
          <AdminBanner
            type="error"
            message={`Unable to load some clinic records from Supabase: ${loadErrors.join(", ")}. Verify database migrations and RLS policies.`}
          />
        )}

        {/* 1. FIVE UNIFIED COMPACT STATISTIC CARDS */}
        <section aria-label="Key Clinic Metrics">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard
              label="Total Appointments"
              value={totalAppts}
              icon={CalendarCheck}
              tone="primary"
              href="/admin/appointments"
            />
            <StatCard
              label="Pending"
              value={pendingAppts}
              icon={Clock}
              tone="warning"
              href="/admin/appointments"
            />
            <StatCard
              label="Confirmed"
              value={confirmedAppts}
              icon={CheckCircle2}
              tone="success"
              href="/admin/appointments"
            />
            <StatCard
              label="Total Services"
              value={services.length}
              icon={Stethoscope}
              tone="teal"
              href="/admin/services"
            />
            <StatCard
              label="Total Doctors"
              value={doctors.length}
              icon={UserRound}
              tone="teal"
              href="/admin/doctors"
            />
          </div>
        </section>

        {/* 2. RECENT APPOINTMENTS (8 cols) + QUICK ACTIONS (4 cols) */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-8">
            <RecentAppointmentsTable appointments={recentAppts} />
          </div>
          <div className="min-w-0 xl:col-span-4">
            <QuickActions />
          </div>
        </div>

        {/* 3. WEBSITE CONTENT OVERVIEW */}
        <section aria-labelledby="content-overview-heading" className="space-y-3">
          <h2
            id="content-overview-heading"
            className="text-[12px] font-semibold uppercase tracking-wider text-[#64748B]"
          >
            Website Content Overview
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <ContentOverviewCard
              title="Services"
              total={services.length}
              icon={Stethoscope}
              href="/admin/services"
              metrics={[
                { label: "Published", value: publishedServices, tone: "teal" },
                { label: "Available", value: availableServices, tone: "green" },
                { label: "Pending Confirmation", value: pendingServices, tone: "amber" },
              ]}
            />
            <ContentOverviewCard
              title="Doctors"
              total={doctors.length}
              icon={UserRound}
              href="/admin/doctors"
              metrics={[
                { label: "Active", value: activeDoctors, tone: "green" },
                { label: "Inactive", value: doctors.length - activeDoctors },
              ]}
            />
            <ContentOverviewCard
              title="Gallery"
              total={gallery.length}
              icon={Images}
              href="/admin/gallery"
              metrics={[
                { label: "Published Photos", value: publishedGallery, tone: "green" },
                { label: "Drafts", value: gallery.length - publishedGallery },
              ]}
            />
            <ContentOverviewCard
              title="Blog"
              total={blogs.length}
              icon={FileText}
              href="/admin/blog"
              metrics={[
                { label: "Published Articles", value: publishedBlogs, tone: "green" },
                { label: "Drafts", value: blogs.length - publishedBlogs },
              ]}
            />
            <ContentOverviewCard
              title="Patient Reviews"
              total={genuineReviews.length}
              icon={MessageSquareQuote}
              href="/admin/reviews"
              metrics={[
                { label: "Pending", value: pendingReviews, tone: "amber" },
                { label: "Approved", value: approvedReviews, tone: "green" },
                { label: "Featured", value: featuredReviews, tone: "teal" },
              ]}
            />
          </div>
        </section>

        {/* 4. SERVICE OVERVIEW (7 cols) + CLINIC INFORMATION (5 cols) */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-7">
            <ContentCard
              title="Service Overview"
              icon={LayoutGrid}
              className="flex h-full flex-col"
              bodyClassName="flex-1 p-0"
              action={
                <Link
                  href="/admin/services"
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0D9488] transition-colors hover:text-[#075B6B]"
                >
                  <span>View All</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            >
              {services.length === 0 ? (
                <EmptyState
                  icon={Stethoscope}
                  title="No services found"
                  description="Add your first dental service from Services Management."
                  className="py-10"
                />
              ) : (
                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-[520px] border-collapse text-left">
                    <thead>
                      <tr className={ADMIN_TABLE_HEAD_ROW_CLASS}>
                        <th className={ADMIN_TABLE_TH_CLASS}>Service</th>
                        <th className={ADMIN_TABLE_TH_CLASS}>Category</th>
                        <th className={ADMIN_TABLE_TH_CLASS}>Status</th>
                        <th className={`${ADMIN_TABLE_TH_CLASS} text-right`}>Order</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {services.slice(0, 6).map((service) => (
                        <tr key={service.id} className="transition-colors hover:bg-[#F7F9FA]">
                          <td className={`${ADMIN_TABLE_TD_CLASS} font-medium whitespace-nowrap`}>
                            {service.title}
                          </td>
                          <td className={`${ADMIN_TABLE_TD_CLASS} text-[#64748B] whitespace-nowrap`}>
                            {service.category}
                          </td>
                          <td className={`${ADMIN_TABLE_TD_CLASS} whitespace-nowrap`}>
                            <StatusBadge status={service.status} />
                          </td>
                          <td className={`${ADMIN_TABLE_TD_CLASS} text-right font-medium tabular-nums text-[#64748B]`}>
                            {service.display_order}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </ContentCard>
          </div>

          <div className="min-w-0 xl:col-span-5">
            <ClinicInformationCard settings={settings} />
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
