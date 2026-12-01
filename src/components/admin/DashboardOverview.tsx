"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Database,
  Cloud,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Package,
  Images,
  Star,
  MapPin,
  Inbox,
  FolderOpen,
  RefreshCw,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface AdminStatusResponse {
  database: {
    configured: boolean;
    connected: boolean;
    tablesInitialized: boolean;
    error: string | null;
  };
  cloudinary: {
    configured: boolean;
    connected?: boolean;
    cloudName: string | null;
    folder?: string | null;
    error?: string | null;
  };
  auth: {
    isUsingDefaultCredentials: boolean;
  };
  counts: {
    products: number;
    categories: number;
    carouselSlides: number;
    reviews: number;
    inquiries: number;
    mediaAssets: number;
  };
}

export function DashboardOverview() {
  const [status, setStatus] = useState<AdminStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [seedError, setSeedError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/status", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as AdminStatusResponse;
        setStatus(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/status", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<AdminStatusResponse>) : null))
      .then((data) => {
        if (active && data) setStatus(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setSeedMessage(null);
    setSeedError(null);
    try {
      const res = await fetch("/api/admin/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ overwrite: false }),
      });
      const data = (await res.json()) as {
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to initialize database");
      }
      setSeedMessage(data.message || "Database initialized and seeded!");
      await fetchStatus();
    } catch (err) {
      setSeedError(err instanceof Error ? err.message : "Seed failed");
    } finally {
      setSeeding(false);
    }
  };

  const quickCards = [
    {
      title: "Products",
      count: status?.counts.products ?? 0,
      sub: `${status?.counts.categories ?? 0} categories`,
      href: "/admin/products",
      icon: Package,
    },
    {
      title: "Carousel Slides",
      count: status?.counts.carouselSlides ?? 0,
      sub: "Large, Tablet & Mobile",
      href: "/admin/carousel",
      icon: Images,
    },
    {
      title: "Google Reviews",
      count: status?.counts.reviews ?? 0,
      sub: "Testimonials & rating",
      href: "/admin/reviews",
      icon: Star,
    },
    {
      title: "Quote Inquiries",
      count: status?.counts.inquiries ?? 0,
      sub: "Contact & location",
      href: "/admin/contact",
      icon: Inbox,
    },
    {
      title: "Cloudinary Media",
      count: status?.counts.mediaAssets ?? 0,
      sub: "Managed image assets",
      href: "/admin/media",
      icon: FolderOpen,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner — Light White & Bluish-Gray with Red Accent */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1.5">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FFF2F2] border border-[#FCD6D8] text-[11px] font-bold uppercase tracking-widest text-[#ED1B23]">
            PrintKit Next.js CMS
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1E293B]">
            Admin Overview &amp; Integration Status
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl">
            Manage your product catalog, responsive hero carousel banners (Desktop, Tablet, Mobile), Google reviews, studio contact/location details, and Cloudinary assets.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchStatus}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-[#F7F8FC] hover:bg-[#EEF2F7] border border-[#E2E8F0] text-[#334155] text-xs font-bold flex items-center gap-2 cursor-pointer shrink-0 self-start md:self-center transition-colors"
        >
          <RefreshCw className={`w-4 h-4 text-[#ED1B23] ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Status</span>
        </button>
      </div>

      {/* Integration Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Neon DB Status */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] text-[#ED1B23] flex items-center justify-center">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1E293B]">Neon PostgreSQL</h3>
                <p className="text-[11px] text-[#64748B]">Database Persistence</p>
              </div>
            </div>
            {status?.database.connected ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#247A45] bg-emerald-50 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B77900] bg-amber-50 px-2.5 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" /> Pending Key
              </span>
            )}
          </div>

          <p className="text-xs text-[#475569] leading-relaxed">
            {status?.database.connected
              ? status.database.tablesInitialized
                ? "Neon database is connected and all tables are ready."
                : "Connected to Neon! Click below to create tables and seed starter data."
              : status?.database.error ||
                "Add DATABASE_URL to .env.local to enable database saving. Storefront safely uses defaults until then."}
          </p>

          <button
            type="button"
            onClick={handleSeedDatabase}
            disabled={seeding || !status?.database.configured}
            className="w-full py-2.5 px-3 rounded-xl bg-[#ED1B23] hover:bg-[#C51017] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {seeding
                ? "Initializing & Seeding..."
                : "Initialize Tables & Seed Defaults"}
            </span>
          </button>

          {seedMessage && (
            <p className="text-[11px] font-semibold text-[#247A45]">{seedMessage}</p>
          )}
          {seedError && (
            <p className="text-[11px] font-semibold text-[#ED1B23]">{seedError}</p>
          )}
        </div>

        {/* Cloudinary Status */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] text-[#ED1B23] flex items-center justify-center">
                <Cloud className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1E293B]">Cloudinary</h3>
                <p className="text-[11px] text-[#64748B]">Asset Management</p>
              </div>
            </div>
            {status?.cloudinary.configured && status.cloudinary.connected !== false ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#247A45] bg-emerald-50 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Connected
              </span>
            ) : status?.cloudinary.configured ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ED1B23] bg-[#FFF2F2] px-2.5 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" /> Auth Error
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B77900] bg-amber-50 px-2.5 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" /> Pending Keys
              </span>
            )}
          </div>

          <p className="text-xs text-[#64748B] leading-relaxed">
            {status?.cloudinary.error
              ? status.cloudinary.error
              : status?.cloudinary.configured
              ? `Connected to Cloudinary cloud "${status.cloudinary.cloudName}" using single asset folder "${status.cloudinary.folder || "printkit"}/".`
              : "Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env to activate direct image uploads."}
          </p>

          <Link
            href="/admin/media"
            className="w-full py-2.5 px-3 rounded-xl border border-[#E2E8F0] hover:border-[#ED1B23] text-xs font-bold text-[#1E293B] flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Open Media Library</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Auth Security Status */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] text-[#ED1B23] flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1E293B]">Admin Security</h3>
                <p className="text-[11px] text-[#64748B]">Session Auth</p>
              </div>
            </div>
            {status?.auth.isUsingDefaultCredentials ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ED1B23] bg-[#FFF2F2] px-2.5 py-1 rounded-full">
                Default Pass
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#247A45] bg-emerald-50 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Custom
              </span>
            )}
          </div>

          <p className="text-xs text-[#475569] leading-relaxed">
            {status?.auth.isUsingDefaultCredentials
              ? "Set ADMIN_USERNAME, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET in .env.local before deploying to production."
              : "Custom admin credentials and signed HTTP-only session cookies are active."}
          </p>

          <Link
            href="/admin/contact"
            className="w-full py-2.5 px-3 rounded-xl border border-[#E2E8F0] hover:border-[#ED1B23] text-xs font-bold text-[#1E293B] flex items-center justify-center gap-1.5 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Configure Contact &amp; Location</span>
          </Link>
        </div>
      </div>

      {/* Quick Stats / Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {quickCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#ED1B23] p-5 transition-all shadow-2xs hover:shadow-md flex flex-col justify-between gap-4 group"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#F7F8FC] group-hover:bg-[#FFF2F2] text-[#1E293B] group-hover:text-[#ED1B23] flex items-center justify-center transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-[#ED1B23] transition-colors" />
              </div>

              <div>
                <div className="text-2xl font-black text-[#1E293B]">
                  {loading ? "—" : card.count}
                </div>
                <div className="text-xs font-bold text-[#1E293B] mt-0.5">
                  {card.title}
                </div>
                <div className="text-[11px] text-[#64748B]">{card.sub}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
