"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Images,
  Star,
  MapPin,
  FolderOpen,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/carousel", label: "Carousel Banners", icon: Images },
  { href: "/admin/reviews", label: "Google Reviews", icon: Star },
  { href: "/admin/contact", label: "Contact & Location", icon: MapPin },
  { href: "/admin/media", label: "Cloudinary Media", icon: FolderOpen },
];

interface AdminShellProps {
  username: string;
  children: React.ReactNode;
}

export function AdminShell({ username, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const renderNavLinks = (onClick?: () => void) => (
    <nav className="flex-1 px-3 py-4 space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              isActive
                ? "bg-[#CC0001] text-white shadow-sm shadow-[#CC0001]/20"
                : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#1E293B]"
            }`}
          >
            <Icon
              className={`w-4 h-4 shrink-0 ${
                isActive ? "text-white" : "text-[#64748B]"
              }`}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-[#334155] flex font-sans">
      {/* Desktop Sidebar — Light White & Bluish-Gray */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white text-[#1E293B] shrink-0 border-r border-[#E2E8F0] sticky top-0 h-screen shadow-[1px_0_8px_rgba(15,23,42,0.03)]">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-col gap-1.5">
          <Link href="/admin" className="block">
            <img
              src="/logo/Printkit%20Final%20Logo_page-0001.jpg"
              alt="PrintKit Logo"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <div className="text-[11px] font-semibold text-[#64748B] tracking-wide">
            Admin Control Panel
          </div>
        </div>

        {renderNavLinks()}

        <div className="p-4 border-t border-[#E2E8F0] bg-[#F7F8FC] space-y-2">
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#CC0001] hover:text-[#CC0001] text-xs font-semibold text-[#334155] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Storefront</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] hover:bg-[#CC0001] hover:border-[#CC0001] text-xs font-semibold text-[#CC0001] hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{loggingOut ? "Signing out..." : `Sign Out (${username})`}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer — Light White */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white text-[#1E293B] flex flex-col h-full shadow-2xl border-r border-[#E2E8F0]">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="block"
              >
                <img
                  src="/logo/Printkit%20Final%20Logo_page-0001.jpg"
                  alt="PrintKit Logo"
                  className="h-8 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg bg-[#F1F5F9] text-[#475569] hover:text-[#CC0001]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderNavLinks(() => setMobileOpen(false))}
            <div className="p-4 border-t border-[#E2E8F0] bg-[#F7F8FC] space-y-2">
              <Link
                href="/"
                target="_blank"
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold text-[#334155]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>View Storefront</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] text-xs font-semibold text-[#CC0001]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#F7F8FC] border border-[#E2E8F0] text-[#334155]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-sm sm:text-base font-extrabold text-[#1E293B]">
              {NAV_ITEMS.find((i) =>
                i.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(i.href)
              )?.label || "Admin Panel"}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] bg-[#F7F8FC] px-3 py-1.5 rounded-full border border-[#E2E8F0]">
              Signed in as <strong className="text-[#1E293B]">{username}</strong>
            </span>
            <Link
              href="/"
              target="_blank"
              className="px-3 py-1.5 rounded-full bg-[#FFF2F2] border border-[#FCD6D8] hover:bg-[#CC0001] text-xs font-bold text-[#CC0001] hover:text-white transition-colors flex items-center gap-1.5"
            >
              <span>Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
