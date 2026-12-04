"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  X,
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { CloudinaryUploader } from "./CloudinaryUploader";
import type { GoogleReviewItem, SiteSettings } from "@/types/cms";
import { DEFAULT_SITE_SETTINGS } from "@/data/defaults";

const AVATAR_COLORS = [
  "#4285F4",
  "#EA4335",
  "#34A853",
  "#FBBC05",
  "#1A73E8",
  "#0F9D58",
  "#8E24AA",
  "#E91E63",
  "#CC0001",
  "#0E0F09",
];

function createEmptyReview(nextOrder: number): GoogleReviewItem {
  return {
    id: "",
    name: "",
    initials: "",
    avatarUrl: "",
    avatarPublicId: "",
    bgColor: "#4285F4",
    rating: 5,
    comment: "",
    reviewDate: "Recently",
    sortOrder: nextOrder,
    isActive: true,
  };
}

export function ReviewsManager() {
  const [reviews, setReviews] = useState<GoogleReviewItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [dataSource, setDataSource] = useState<"database" | "defaults">("defaults");
  const [loading, setLoading] = useState(true);

  const [savingSummary, setSavingSummary] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState<GoogleReviewItem>(createEmptyReview(1));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [revRes, setRes] = await Promise.all([
        fetch("/api/reviews?includeInactive=true", { cache: "no-store" }),
        fetch("/api/settings", { cache: "no-store" }),
      ]);
      if (revRes.ok) {
        const d = (await revRes.json()) as {
          reviews: GoogleReviewItem[];
          source: "database" | "defaults";
        };
        setReviews(d.reviews || []);
        setDataSource(d.source || "defaults");
      }
      if (setRes.ok) {
        const s = (await setRes.json()) as { settings: SiteSettings };
        if (s.settings) setSettings(s.settings);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/reviews?includeInactive=true", { cache: "no-store" }).then((r) =>
        r.ok
          ? (r.json() as Promise<{
              reviews: GoogleReviewItem[];
              source: "database" | "defaults";
            }>)
          : null
      ),
      fetch("/api/settings", { cache: "no-store" }).then((r) =>
        r.ok ? (r.json() as Promise<{ settings: SiteSettings }>) : null
      ),
    ])
      .then(([revData, setData]) => {
        if (!active) return;
        if (revData) {
          setReviews(revData.reviews || []);
          setDataSource(revData.source || "defaults");
        }
        if (setData?.settings) {
          setSettings(setData.settings);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveGoogleSummary = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSummary(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save Google rating summary");
      setFeedback({ type: "success", text: "Google Rating summary & review link saved!" });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSavingSummary(false);
    }
  };

  const openNew = () => {
    setForm(createEmptyReview(reviews.length + 1));
    setIsNew(true);
    setIsEditing(true);
    setFeedback(null);
  };

  const openEdit = (rev: GoogleReviewItem) => {
    setForm({ ...rev });
    setIsNew(false);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const url = isNew
        ? "/api/reviews"
        : `/api/reviews/${encodeURIComponent(form.id)}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save review");

      setFeedback({
        type: "success",
        text: isNew ? "Google review added!" : "Google review updated!",
      });
      await loadData();
      setIsEditing(false);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save review",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (rev: GoogleReviewItem) => {
    if (!window.confirm(`Delete review by "${rev.name}"?`)) return;
    setFeedback(null);
    try {
      const res = await fetch(`/api/reviews/${encodeURIComponent(rev.id)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to delete review");
      setFeedback({ type: "success", text: `Deleted review by "${rev.name}".` });
      await loadData();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#1E293B]">
            Google Reviews Manager
          </h2>
          <p className="text-xs text-[#475569]">
            Manage featured customer reviews, star ratings, and your Google Business Review link.
            {dataSource === "defaults" && (
              <span className="ml-2 text-[#B77900] font-semibold">
                (Viewing defaults — add Neon DATABASE_URL to persist edits)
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
          <span>Add Review</span>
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

      {/* Google Rating Summary Card */}
      <form
        onSubmit={handleSaveGoogleSummary}
        className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4"
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#1E293B]">
              Google Rating Badge &amp; Write-a-Review Link
            </h3>
            <p className="text-[11px] text-[#64748B]">
              Controls the aggregate score widget and &ldquo;Write a Review on Google&rdquo; CTA button on the storefront.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingSummary}
            className="px-4 py-2 rounded-xl bg-[#CC0001] hover:bg-[#A80001] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-2xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingSummary ? "Saving..." : "Save Summary"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              Aggregate Rating
            </label>
            <input
              type="text"
              value={settings.googleRating}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, googleRating: e.target.value }))
              }
              placeholder="4.8"
              className="w-full px-3 py-2 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              Total Verified Reviews
            </label>
            <input
              type="number"
              value={settings.googleReviewCount}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  googleReviewCount: parseInt(e.target.value, 10) || 0,
                }))
              }
              className="w-full px-3 py-2 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-bold"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              Google Business Review URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={settings.googleReviewUrl}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    googleReviewUrl: e.target.value,
                  }))
                }
                placeholder="https://g.page/r/..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs"
              />
              {settings.googleReviewUrl && (
                <a
                  href={settings.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl border border-[#E2E8F0] hover:border-[#CC0001] text-[#1E293B] flex items-center"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </form>

      {/* Reviews Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center text-xs text-[#64748B]">
          Loading reviews...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    {rev.avatarUrl ? (
                      <img
                        src={rev.avatarUrl}
                        alt={rev.name}
                        className="w-10 h-10 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: rev.bgColor || "#4285F4" }}
                      >
                        {rev.initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-[#1E293B] truncate">
                        {rev.name}
                      </h4>
                      <div className="text-[11px] text-[#64748B]">
                        {rev.reviewDate || "Google Review"} • #{rev.sortOrder}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      rev.isActive
                        ? "bg-emerald-50 text-[#247A45]"
                        : "bg-neutral-100 text-[#64748B]"
                    }`}
                  >
                    {rev.isActive ? "Active" : "Hidden"}
                  </span>
                </div>

                <div className="flex items-center gap-0.5">
                  {[...Array(Math.min(5, Math.max(1, rev.rating)))].map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]"
                    />
                  ))}
                </div>

                <p className="text-xs text-[#475569] leading-relaxed line-clamp-4">
                  {rev.comment}
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(rev)}
                  className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#CC0001] text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Pencil className="w-3 h-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(rev)}
                  className="p-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#CC0001] hover:bg-[#FFF2F2] text-[#CC0001] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal — Light Theme */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-[#E2E8F0]">
            <div className="px-6 py-4 bg-[#F7F8FC] border-b border-[#E2E8F0] flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E293B]">
                {isNew ? "Add Google Review" : `Edit Review: ${form.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="w-8 h-8 rounded-full bg-white border border-[#E2E8F0] hover:border-[#CC0001] text-[#475569] hover:text-[#CC0001] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveReview}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Reviewer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g. Rajesh Kumar"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs outline-none focus:border-[#CC0001]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Initials
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={form.initials}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        initials: e.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="Auto"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-bold outline-none focus:border-[#CC0001]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Star Rating
                  </label>
                  <div className="flex items-center gap-1.5 py-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, rating: star }))}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= form.rating
                              ? "fill-[#F59E0B] text-[#F59E0B]"
                              : "text-neutral-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Review Date Label
                  </label>
                  <input
                    type="text"
                    value={form.reviewDate || ""}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, reviewDate: e.target.value }))
                    }
                    placeholder="e.g. 2 weeks ago"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs outline-none focus:border-[#CC0001]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Avatar Badge Color
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {AVATAR_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, bgColor: color }))}
                      className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                        form.bgColor === color
                          ? "ring-2 ring-offset-2 ring-[#0E0F09] scale-110"
                          : ""
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <CloudinaryUploader
                label="Reviewer Avatar Photo (Optional)"
                hint="Square 200×200"
                folder="printkit"
                value={form.avatarUrl || ""}
                publicId={form.avatarPublicId || ""}
                onChange={(url, publicId) =>
                  setForm((prev) => ({
                    ...prev,
                    avatarUrl: url,
                    avatarPublicId: publicId,
                  }))
                }
                previewAspect="aspect-[3/1]"
              />

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Review Comment *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.comment}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, comment: e.target.value }))
                  }
                  placeholder="Write or paste the customer's Google review..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs outline-none focus:border-[#CC0001]"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <label className="text-xs font-bold">Order</label>
                    <input
                      type="number"
                      value={form.sortOrder}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          sortOrder: parseInt(e.target.value, 10) || 0,
                        }))
                      }
                      className="w-16 px-2 py-1 rounded-lg bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-bold"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#CC0001]"
                    />
                    <span>Active</span>
                  </label>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-xl border border-[#E2E8F0] text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-xl bg-[#CC0001] hover:bg-[#A80001] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? "Saving..." : "Save Review"}</span>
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
