"use client";

import React, { useEffect, useState } from "react";
import {
  Save,
  MapPin,
  Phone,
  Share2,
  Inbox,
  CheckCircle2,
  AlertCircle,
  Trash2,
  MessageSquare,
} from "lucide-react";
import { DEFAULT_SITE_SETTINGS } from "@/data/defaults";
import type { InquiryItem, SiteSettings } from "@/types/cms";

export function ContactLocationManager() {
  const [activeTab, setActiveTab] = useState<"settings" | "inquiries">("settings");
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [dataSource, setDataSource] = useState<"database" | "defaults">("defaults");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/settings", { cache: "no-store" }).then((r) =>
        r.ok
          ? (r.json() as Promise<{
              settings: SiteSettings;
              source: "database" | "defaults";
            }>)
          : null
      ),
      fetch("/api/inquiries", { cache: "no-store" }).then((r) =>
        r.ok ? (r.json() as Promise<{ inquiries: InquiryItem[] }>) : null
      ),
    ])
      .then(([setData, inqData]) => {
        if (!active) return;
        if (setData) {
          if (setData.settings) setSettings(setData.settings);
          setDataSource(setData.source || "defaults");
        }
        if (inqData) {
          setInquiries(inqData.inquiries || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save contact & location settings");
      setFeedback({ type: "success", text: "Contact, location & social details saved!" });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save settings",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleInquiryStatus = async (
    id: string,
    status: InquiryItem["status"]
  ) => {
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setInquiries((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status } : item))
        );
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!window.confirm("Delete this inquiry?")) return;
    const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#1E293B]">
            Contact, Location &amp; Inquiries
          </h2>
          <p className="text-xs text-[#475569]">
            Update phone, WhatsApp order routing number, studio address, Google Maps embed, and social links.
            {dataSource === "defaults" && (
              <span className="ml-2 text-[#B77900] font-semibold">
                (Viewing defaults — add Neon DATABASE_URL to save edits)
              </span>
            )}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white border border-[#E2E8F0] p-1 gap-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              activeTab === "settings"
                ? "bg-[#ED1B23] text-white shadow-2xs"
                : "text-[#475569] hover:bg-[#F7F8FC]"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Contact &amp; Location</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inquiries")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              activeTab === "inquiries"
                ? "bg-[#ED1B23] text-white"
                : "text-[#475569] hover:bg-[#F7F8FC]"
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Inquiries ({inquiries.length})</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-[#247A45]"
              : "bg-[#FFF2F2] border-[#FCD6D8] text-[#ED1B23]"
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

      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center text-xs text-[#64748B]">
          Loading settings...
        </div>
      ) : activeTab === "settings" ? (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          {/* Business & Direct Contact */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-[#1E293B] flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#ED1B23]" />
              Business &amp; Direct Contact Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  value={settings.businessName}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      businessName: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Brand Tagline
                </label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, tagline: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Display Phone Number
                </label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="+91 93619 15818"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  WhatsApp Order Number (country code + digits, no +)
                </label>
                <input
                  type="text"
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      whatsappNumber: e.target.value,
                    }))
                  }
                  placeholder="919361915818"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Support Email
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Working Hours
                </label>
                <input
                  type="text"
                  value={settings.workingHours}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      workingHours: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-medium"
                />
              </div>
            </div>
          </div>

          {/* Location & Google Maps */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-[#1E293B] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#ED1B23]" />
              Studio Location &amp; Google Maps
            </h3>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Full Production Facility / Store Address
              </label>
              <textarea
                rows={2}
                value={settings.address}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, address: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-medium"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Google Maps Directions Link
                </label>
                <input
                  type="url"
                  value={settings.mapDirectionsUrl}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      mapDirectionsUrl: e.target.value,
                    }))
                  }
                  placeholder="https://maps.google.com/?q=..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Google Maps Embed Iframe URL (src attribute)
                </label>
                <input
                  type="url"
                  value={settings.mapEmbedUrl}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      mapEmbedUrl: e.target.value,
                    }))
                  }
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Latitude (Optional)
                </label>
                <input
                  type="text"
                  value={settings.latitude}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, latitude: e.target.value }))
                  }
                  placeholder="e.g. 13.0827"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Longitude (Optional)
                </label>
                <input
                  type="text"
                  value={settings.longitude}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      longitude: e.target.value,
                    }))
                  }
                  placeholder="e.g. 80.2707"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-mono"
                />
              </div>
            </div>

            {settings.mapEmbedUrl && (
              <div className="rounded-xl overflow-hidden border border-[#E2E8F0] h-48">
                <iframe
                  src={settings.mapEmbedUrl}
                  title="Map Preview"
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>
            )}
          </div>

          {/* Social Links */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-[#1E293B] flex items-center gap-2">
              <Share2 className="w-4 h-4 text-[#ED1B23]" />
              Social Media Profiles
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Official Handle
                </label>
                <input
                  type="text"
                  value={settings.socialHandle}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      socialHandle: e.target.value,
                    }))
                  }
                  placeholder="@printkit.official"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Instagram URL
                </label>
                <input
                  type="url"
                  value={settings.instagramUrl}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      instagramUrl: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Facebook URL
                </label>
                <input
                  type="url"
                  value={settings.facebookUrl}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      facebookUrl: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={settings.linkedinUrl}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      linkedinUrl: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  YouTube URL
                </label>
                <input
                  type="url"
                  value={settings.youtubeUrl}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      youtubeUrl: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  X (Twitter) URL
                </label>
                <input
                  type="url"
                  value={settings.twitterUrl}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      twitterUrl: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3 rounded-xl bg-[#ED1B23] hover:bg-[#C51017] text-white text-xs font-extrabold flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving Settings..." : "Save All Contact & Location Details"}</span>
            </button>
          </div>
        </form>
      ) : (
        /* Inquiries Inbox */
        <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
          {inquiries.length === 0 ? (
            <div className="p-12 text-center text-xs text-[#64748B]">
              No customer quote inquiries recorded yet. Submissions from the storefront contact form appear here once Neon DB is connected.
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-extrabold text-[#1E293B]">
                        {inq.name}
                      </span>
                      <span className="text-xs font-semibold text-[#ED1B23]">
                        {inq.product} {inq.quantity ? `(${inq.quantity})` : ""}
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        • {new Date(inq.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs text-[#475569]">
                      {inq.phone} • {inq.email}
                    </div>
                    {inq.message && (
                      <p className="text-xs text-[#1E293B] bg-[#F7F8FC] p-2.5 rounded-xl mt-2">
                        {inq.message}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        handleInquiryStatus(
                          inq.id,
                          e.target.value as InquiryItem["status"]
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-bold"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    <a
                      href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-[#25D366] text-white"
                      title="Message on WhatsApp"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleDeleteInquiry(inq.id)}
                      className="p-2 rounded-lg border border-[#E2E8F0] hover:border-[#ED1B23] text-[#ED1B23] cursor-pointer"
                      title="Delete inquiry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
