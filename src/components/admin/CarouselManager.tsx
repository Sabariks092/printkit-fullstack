"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Monitor,
  Tablet,
  Smartphone,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { CloudinaryUploader } from "./CloudinaryUploader";
import type {
  CarouselBadge,
  CarouselBadgeIconName,
  CarouselSlide,
} from "@/types/cms";

const ICON_OPTIONS: CarouselBadgeIconName[] = [
  "FileText",
  "Layers",
  "Award",
  "Zap",
  "Sparkles",
  "ShieldCheck",
  "Truck",
  "Tag",
  "Frame",
  "CheckCircle2",
  "Palette",
  "Printer",
  "Package",
];

function createEmptySlide(nextOrder: number): CarouselSlide {
  return {
    id: "",
    categoryTag: "Commercial Printing",
    titleWhite: "",
    titleRed: "",
    description: "",
    primaryCta: "Explore Products",
    secondaryCta: "Request Quote",
    primaryCtaLink: "#products",
    secondaryCtaLink: "#contact",
    startingPrice: "",
    turnaround: "24-48 HR Delivery",
    specCode: "",
    imageDesktopUrl: "",
    imageDesktopPublicId: "",
    imageTabletUrl: "",
    imageTabletPublicId: "",
    imageMobileUrl: "",
    imageMobilePublicId: "",
    badges: [
      { icon: "ShieldCheck", title: "Premium Stock", sub: "350+ GSM Quality" },
      { icon: "Zap", title: "2400 DPI", sub: "Ultra-Sharp Prints" },
      { icon: "Truck", title: "Fast Delivery", sub: "Express Turnaround" },
    ],
    features: [],
    sortOrder: nextOrder,
    isActive: true,
  };
}

export function CarouselManager() {
  const [slides, setSlides] = useState<CarouselSlide[]>([]);
  const [dataSource, setDataSource] = useState<"database" | "defaults">("defaults");
  const [loading, setLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState<CarouselSlide>(createEmptySlide(1));
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadSlides = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/carousel?includeInactive=true", {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          slides: CarouselSlide[];
          source: "database" | "defaults";
        };
        setSlides(data.slides || []);
        setDataSource(data.source || "defaults");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/carousel?includeInactive=true", { cache: "no-store" })
      .then((res) =>
        res.ok
          ? (res.json() as Promise<{
              slides: CarouselSlide[];
              source: "database" | "defaults";
            }>)
          : null
      )
      .then((data) => {
        if (!active || !data) return;
        setSlides(data.slides || []);
        setDataSource(data.source || "defaults");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openNew = () => {
    setForm(createEmptySlide(slides.length + 1));
    setIsNew(true);
    setIsEditing(true);
    setPreviewDevice("desktop");
    setFeedback(null);
  };

  const openEdit = (slide: CarouselSlide) => {
    setForm(JSON.parse(JSON.stringify(slide)) as CarouselSlide);
    setIsNew(false);
    setIsEditing(true);
    setPreviewDevice("desktop");
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const url = isNew
        ? "/api/carousel"
        : `/api/carousel/${encodeURIComponent(form.id)}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save carousel slide");

      setFeedback({
        type: "success",
        text: isNew ? "Carousel slide created!" : "Carousel slide updated!",
      });
      await loadSlides();
      setIsEditing(false);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save slide",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slide: CarouselSlide) => {
    if (!window.confirm(`Delete slide "${slide.titleWhite}"?`)) return;
    setFeedback(null);
    try {
      const res = await fetch(`/api/carousel/${encodeURIComponent(slide.id)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to delete slide");
      setFeedback({ type: "success", text: `Deleted "${slide.titleWhite}".` });
      await loadSlides();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    }
  };

  const updateBadge = (index: number, patch: Partial<CarouselBadge>) => {
    setForm((prev) => {
      const next = [...(prev.badges || [])];
      next[index] = { ...next[index], ...patch };
      return { ...prev, badges: next };
    });
  };

  const currentPreviewImage =
    previewDevice === "desktop"
      ? form.imageDesktopUrl
      : previewDevice === "tablet"
        ? form.imageTabletUrl || form.imageDesktopUrl
        : form.imageMobileUrl || form.imageTabletUrl || form.imageDesktopUrl;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#1E293B]">
            Responsive Hero Carousel Banners
          </h2>
          <p className="text-xs text-[#475569]">
            Upload separate optimized Cloudinary images for <strong>Large (Desktop)</strong>,{" "}
            <strong>Tablet</strong>, and <strong>Small (Mobile)</strong> screens per slide.
            {dataSource === "defaults" && (
              <span className="ml-2 text-[#B77900] font-semibold">
                (Viewing defaults — add Neon DATABASE_URL to save edits)
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2.5 rounded-xl bg-[#CC0001] hover:bg-[#A80001] text-white text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Carousel Slide</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-[#247A45]"
              : "bg-[#FFF2F2] border-[#FCD6D8] text-[#CC0001]"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Slides List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center text-xs text-[#64748B]">
          Loading carousel slides...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {slides.map((slide) => (
            <div
              key={slide.id}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-5 flex flex-col lg:flex-row gap-5 items-start lg:items-center"
            >
              {/* 3 Device Thumbnails */}
              <div className="grid grid-cols-3 gap-2.5 w-full lg:w-[410px] shrink-0 items-end">
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-[#475569] flex items-center gap-1">
                    <Monitor className="w-3 h-3 text-[#CC0001]" /> Large (2400×503)
                  </div>
                  <div className="aspect-[2400/503] rounded-lg bg-[#F1F5F9] overflow-hidden border border-[#E2E8F0]">
                    {slide.imageDesktopUrl && (
                      <img
                        src={slide.imageDesktopUrl}
                        alt="Desktop"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-[#475569] flex items-center gap-1">
                    <Tablet className="w-3 h-3 text-[#CC0001]" /> Tablet (1024×540)
                  </div>
                  <div className="aspect-[1024/540] rounded-lg bg-[#F1F5F9] overflow-hidden border border-[#E2E8F0]">
                    {(slide.imageTabletUrl || slide.imageDesktopUrl) && (
                      <img
                        src={slide.imageTabletUrl || slide.imageDesktopUrl}
                        alt="Tablet"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-[#475569] flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-[#CC0001]" /> Small (640×720)
                  </div>
                  <div className="h-20 aspect-[640/720] mx-auto rounded-lg bg-[#F1F5F9] overflow-hidden border border-[#E2E8F0]">
                    {(slide.imageMobileUrl || slide.imageDesktopUrl) && (
                      <img
                        src={slide.imageMobileUrl || slide.imageDesktopUrl}
                        alt="Mobile"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Slide Metadata */}
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F7F8FC] border border-[#E2E8F0] text-[#475569]">
                    Order #{slide.sortOrder}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      slide.isActive
                        ? "bg-emerald-50 text-[#247A45]"
                        : "bg-neutral-100 text-[#64748B]"
                    }`}
                  >
                    {slide.isActive ? "Active" : "Hidden"}
                  </span>
                  {slide.categoryTag && (
                    <span className="text-[11px] font-semibold text-[#CC0001]">
                      {slide.categoryTag}
                    </span>
                  )}
                </div>

                <h3 className="text-base font-extrabold text-[#1E293B]">
                  {slide.titleWhite}{" "}
                  <span className="text-[#CC0001]">{slide.titleRed}</span>
                </h3>
                <p className="text-xs text-[#475569] line-clamp-2">
                  {slide.description}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                <button
                  type="button"
                  onClick={() => openEdit(slide)}
                  className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] hover:border-[#CC0001] hover:text-[#CC0001] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(slide)}
                  className="p-2 rounded-xl border border-[#E2E8F0] hover:border-[#CC0001] hover:bg-[#FFF2F2] text-[#CC0001] cursor-pointer"
                  title="Delete slide"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slide Editor Modal — Light Theme */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-[#E2E8F0]">
            <div className="px-6 py-4 bg-[#F7F8FC] border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-extrabold text-[#1E293B]">
                  {isNew ? "Add Carousel Slide" : `Edit Slide: ${form.titleWhite}`}
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  Upload separate images for Desktop (Large), Tablet, and Mobile (Small) viewports
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="w-8 h-8 rounded-full bg-white border border-[#E2E8F0] hover:border-[#CC0001] text-[#475569] hover:text-[#CC0001] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              {/* Live Responsive Device Preview */}
              <div className="space-y-3 bg-[#F7F8FC] p-4 rounded-2xl border border-[#E2E8F0]">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-extrabold text-[#1E293B]">
                    Live Responsive Preview
                  </span>
                  <div className="inline-flex rounded-xl bg-white border border-[#E2E8F0] p-1 gap-1">
                    {(
                      [
                        { id: "desktop", label: "Large (Desktop)", icon: Monitor },
                        { id: "tablet", label: "Tablet", icon: Tablet },
                        { id: "mobile", label: "Small (Mobile)", icon: Smartphone },
                      ] as const
                    ).map((d) => {
                      const Icon = d.icon;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setPreviewDevice(d.id)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                            previewDevice === d.id
                              ? "bg-[#CC0001] text-white"
                              : "text-[#475569] hover:bg-[#F7F8FC]"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{d.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                  <div className="flex justify-center">
                  <div
                    className={`relative rounded-xl overflow-hidden bg-[#0E0F09] text-white transition-all ${
                      previewDevice === "desktop"
                        ? "w-full aspect-[2400/503]"
                        : previewDevice === "tablet"
                          ? "w-[560px] max-w-full aspect-[1024/540]"
                          : "w-[280px] max-w-full aspect-[640/720]"
                    }`}
                  >
                    {currentPreviewImage && (
                      <img
                        src={currentPreviewImage}
                        alt="Slide preview"
                        className="absolute inset-0 w-full h-full object-cover object-center"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0E0F09]/90 via-[#0E0F09]/60 to-transparent" />
                    <div className="absolute inset-0 z-10 flex items-center p-5">
                      <div className="max-w-sm space-y-2">
                        <div className="text-base sm:text-lg font-extrabold leading-tight">
                          {form.titleWhite || "Headline White"}{" "}
                          <span className="text-[#CC0001]">
                            {form.titleRed || "Accent Red"}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 line-clamp-2">
                          {form.description || "Slide description preview..."}
                        </p>
                        <div className="flex gap-2 pt-1">
                          <span className="px-3 py-1 rounded-md bg-[#CC0001] text-[10px] font-bold">
                            {form.primaryCta || "Explore"}
                          </span>
                          <span className="px-3 py-1 rounded-md border border-white/30 text-[10px] font-semibold">
                            {form.secondaryCta || "Contact"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-center text-[11px] text-[#64748B]">
                  {previewDevice === "desktop"
                    ? "Desktop Preview: Exact 2400 × 503 px proportion (Ratio 2400:503 / 4.77:1) — maintained across all large screens ≥ 1024px"
                    : previewDevice === "tablet"
                      ? "Tablet Preview: Exact 1024 × 540 px proportion (Ratio 19:10 / 1.90:1) — shown on screens 640px – 1023px"
                      : "Mobile Preview: Exact 640 × 720 px proportion (Ratio 8:9 / 0.89:1) — shown on screens < 640px"}
                </div>
              </div>

              {/* 3 Responsive Cloudinary Image Uploaders */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1E293B]">
                    Responsive Screen Images (Cloudinary — Single Folder)
                  </h4>
                  <span className="text-[11px] text-[#64748B]">
                    Match these exact proportions so images never crop or cut off
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                  <div className="p-4 rounded-2xl border border-[#E2E8F0] bg-white space-y-2">
                    <CloudinaryUploader
                      label="Large Screen (Desktop ≥1024px)"
                      hint="2400 × 503 px"
                      folder="printkit"
                      value={form.imageDesktopUrl}
                      publicId={form.imageDesktopPublicId}
                      onChange={(url, publicId) =>
                        setForm((prev) => ({
                          ...prev,
                          imageDesktopUrl: url,
                          imageDesktopPublicId: publicId,
                        }))
                      }
                      previewAspect="aspect-[2400/503]"
                    />
                    <div className="text-[11px] text-[#475569] bg-[#F7F8FC] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
                      Size: <strong className="text-[#1E293B]">2400 × 503 px</strong> • Ratio:{" "}
                      <strong className="text-[#CC0001]">2400:503 (4.77:1)</strong>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl border border-[#E2E8F0] bg-white space-y-2">
                    <CloudinaryUploader
                      label="Tablet Screen (640px – 1023px)"
                      hint="1024 × 540 px"
                      folder="printkit"
                      value={form.imageTabletUrl || ""}
                      publicId={form.imageTabletPublicId}
                      onChange={(url, publicId) =>
                        setForm((prev) => ({
                          ...prev,
                          imageTabletUrl: url,
                          imageTabletPublicId: publicId,
                        }))
                      }
                      previewAspect="aspect-[1024/540]"
                    />
                    <div className="text-[11px] text-[#475569] bg-[#F7F8FC] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
                      Size: <strong className="text-[#1E293B]">1024 × 540 px</strong> • Ratio:{" "}
                      <strong className="text-[#CC0001]">19:10 (1.90:1)</strong>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl border border-[#E2E8F0] bg-white space-y-2">
                    <CloudinaryUploader
                      label="Small Screen (Mobile <640px)"
                      hint="640 × 720 px"
                      folder="printkit"
                      value={form.imageMobileUrl || ""}
                      publicId={form.imageMobilePublicId}
                      onChange={(url, publicId) =>
                        setForm((prev) => ({
                          ...prev,
                          imageMobileUrl: url,
                          imageMobilePublicId: publicId,
                        }))
                      }
                      previewAspect="aspect-[640/720]"
                    />
                    <div className="text-[11px] text-[#475569] bg-[#F7F8FC] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
                      Size: <strong className="text-[#1E293B]">640 × 720 px</strong> • Ratio:{" "}
                      <strong className="text-[#CC0001]">8:9 (0.89:1)</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Slide Copy & CTAs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Primary Headline (White) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.titleWhite}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, titleWhite: e.target.value }))
                    }
                    placeholder="e.g. Multi-Page Brochures"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs outline-none focus:border-[#CC0001]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Accent Headline (Red)
                  </label>
                  <input
                    type="text"
                    value={form.titleRed}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, titleRed: e.target.value }))
                    }
                    placeholder="e.g. & Sales Catalogs."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs outline-none focus:border-[#CC0001]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Category Tag
                  </label>
                  <input
                    type="text"
                    value={form.categoryTag}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, categoryTag: e.target.value }))
                    }
                    placeholder="e.g. Commercial Printing"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs outline-none focus:border-[#CC0001]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs outline-none focus:border-[#CC0001]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Primary CTA Label
                  </label>
                  <input
                    type="text"
                    value={form.primaryCta}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, primaryCta: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Primary CTA Link
                  </label>
                  <input
                    type="text"
                    value={form.primaryCtaLink || "#products"}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        primaryCtaLink: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Secondary CTA Label
                  </label>
                  <input
                    type="text"
                    value={form.secondaryCta}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        secondaryCta: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Secondary CTA Link
                  </label>
                  <input
                    type="text"
                    value={form.secondaryCtaLink || "#contact"}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        secondaryCtaLink: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-mono"
                  />
                </div>
              </div>

              {/* Trust Badges */}
              <div className="space-y-2.5 pt-3 border-t border-[#E2E8F0]">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1E293B]">
                  Trust Badges (3 Highlights)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {(form.badges || []).map((b, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] space-y-2"
                    >
                      <select
                        value={b.icon}
                        onChange={(e) =>
                          updateBadge(idx, {
                            icon: e.target.value as CarouselBadgeIconName,
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs font-semibold"
                      >
                        {ICON_OPTIONS.map((ic) => (
                          <option key={ic} value={ic}>
                            {ic}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={b.title}
                        onChange={(e) =>
                          updateBadge(idx, { title: e.target.value })
                        }
                        placeholder="Badge title"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={b.sub}
                        onChange={(e) =>
                          updateBadge(idx, { sub: e.target.value })
                        }
                        placeholder="Badge subtitle"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Ordering & Status */}
              <div className="flex items-center justify-between flex-wrap gap-4 pt-3 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-[#1E293B]">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={form.sortOrder}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          sortOrder: parseInt(e.target.value, 10) || 0,
                        }))
                      }
                      className="w-20 px-3 py-1.5 rounded-lg bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-bold"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#1E293B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isActive: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-[#CC0001]"
                    />
                    <span>Active Slide</span>
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-5 py-2.5 rounded-xl border border-[#E2E8F0] text-xs font-bold text-[#1E293B] hover:bg-[#F7F8FC] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-[#CC0001] hover:bg-[#A80001] text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? "Saving..." : "Save Slide"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
