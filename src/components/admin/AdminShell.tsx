"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const SIDEBAR_STORAGE_KEY = "saruk_admin_sidebar_collapsed";

const ROUTE_META: { prefix: string; title: string; description: string }[] = [
  {
    prefix: "/admin/appointments",
    title: "Appointments",
    description: "Review and manage patient appointment enquiries.",
  },
  {
    prefix: "/admin/services",
    title: "Services",
    description: "Manage dental services, availability status, images, and display ordering.",
  },
  {
    prefix: "/admin/doctors",
    title: "Doctors",
    description: "Manage doctor profiles, qualifications, and display order.",
  },
  {
    prefix: "/admin/gallery",
    title: "Gallery",
    description: "Upload, crop, organize, and publish clinic photographs.",
  },
  {
    prefix: "/admin/blog",
    title: "Blog",
    description: "Create, edit, and publish oral health articles and SEO metadata.",
  },
  {
    prefix: "/admin/settings",
    title: "Settings",
    description: "Manage clinic information, opening hours, website content, and media.",
  },
  {
    prefix: "/admin",
    title: "Dashboard",
    description: "Overview of your clinic website and appointment activity.",
  },
];

function getRouteMeta(pathname: string) {
  return (
    ROUTE_META.find((m) => pathname.startsWith(m.prefix)) ??
    ROUTE_META[ROUTE_META.length - 1]
  );
}

/**
 * Hydration-safe subscription to sidebar collapsed state stored in localStorage.
 * Defaults to compact (collapsed) on tablet (768px-1023px) and expanded on desktop (>=1024px)
 * when no explicit user preference has been saved yet.
 */
function subscribeSidebarPreference(callback: () => void) {
  const handleStorage = (e: StorageEvent) => {
    if (e.key === SIDEBAR_STORAGE_KEY) callback();
  };
  const mql = window.matchMedia("(min-width: 1024px)");
  window.addEventListener("storage", handleStorage);
  window.addEventListener("saruk-sidebar-change", callback);
  mql.addEventListener("change", callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("saruk-sidebar-change", callback);
    mql.removeEventListener("change", callback);
  };
}

function getSidebarSnapshot(): boolean {
  try {
    const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (saved === "true") return true;
    if (saved === "false") return false;
  } catch {
    // Ignore storage access errors
  }
  // Default compact on tablet (<1024px), expanded on desktop (>=1024px)
  return !window.matchMedia("(min-width: 1024px)").matches;
}

function getServerSidebarSnapshot(): boolean {
  return false;
}

export function AdminShell({
  userEmail,
  title,
  description,
  children,
}: {
  userEmail?: string | null;
  title?: string;
  description?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpenPath, setDrawerOpenPath] = React.useState<string | null>(null);
  const mobileOpen = drawerOpenPath === pathname;

  const collapsed = React.useSyncExternalStore(
    subscribeSidebarPreference,
    getSidebarSnapshot,
    getServerSidebarSnapshot
  );

  const toggleCollapse = React.useCallback(() => {
    const next = !getSidebarSnapshot();
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage access errors
    }
    window.dispatchEvent(new Event("saruk-sidebar-change"));
  }, []);

  // Close mobile drawer on Escape
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lock background scroll while mobile drawer is open
  React.useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  async function handleLogout() {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  }

  const meta = getRouteMeta(pathname);

  return (
    <div className="min-h-dvh w-full max-w-full overflow-x-clip bg-[#F7F9FA] text-[#193442] md:flex">
      {/* Desktop & Tablet Fixed Collapsible Sidebar (250px expanded / 76px collapsed) */}
      <aside
        className={cn(
          "hidden shrink-0 transition-[width] duration-250 ease-in-out md:block",
          collapsed ? "w-[76px]" : "w-[250px]"
        )}
      >
        <div
          className={cn(
            "fixed inset-y-0 left-0 z-40 border-r border-[#064C5A] bg-[#075B6B] transition-[width] duration-250 ease-in-out",
            collapsed ? "w-[76px]" : "w-[250px]"
          )}
        >
          <AdminSidebar
            userEmail={userEmail}
            collapsed={collapsed}
            onToggleCollapse={toggleCollapse}
            onSignOut={handleLogout}
          />
        </div>
      </aside>

      {/* Mobile Off-Canvas Drawer (<768px) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label="Admin Navigation Drawer">
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-[#193442]/45 backdrop-blur-[2px] transition-opacity"
            onClick={() => setDrawerOpenPath(null)}
          />
          <div className="relative z-10 h-full w-[250px] max-w-[85vw] bg-[#075B6B] shadow-2xl">
            <AdminSidebar
              userEmail={userEmail}
              collapsed={false}
              showCollapseToggle={false}
              onSignOut={handleLogout}
              onNavigate={() => setDrawerOpenPath(null)}
            />
          </div>
        </div>
      )}

      {/* Main Content Area (smoothly occupies full remaining viewport width) */}
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <AdminHeader
          title={title || meta.title}
          description={description || meta.description}
          userEmail={userEmail}
          mobileMenuOpen={mobileOpen}
          onToggleMobileMenu={() =>
            setDrawerOpenPath((prev) => (prev === pathname ? null : pathname))
          }
          onSignOut={handleLogout}
        />

        <main className="w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
