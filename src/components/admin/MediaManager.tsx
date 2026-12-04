"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Upload,
  Trash2,
  Copy,
  Check,
  FolderOpen,
  Cloud,
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import type { MediaAsset } from "@/types/cms";

export function MediaManager() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [folderName, setFolderName] = useState("printkit");
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/upload", { cache: "no-store" });
      const data = (await res.json()) as {
        assets?: MediaAsset[];
        folder?: string;
        cloudinaryConfigured?: boolean;
        error?: string;
      };
      setAssets(data.assets || []);
      if (data.folder) setFolderName(data.folder);
      setCloudinaryConfigured(Boolean(data.cloudinaryConfigured));
      if (data.error) setError(data.error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/upload", { cache: "no-store" })
      .then(
        (res) =>
          res.json() as Promise<{
            assets?: MediaAsset[];
            folder?: string;
            cloudinaryConfigured?: boolean;
            error?: string;
          }>
      )
      .then((data) => {
        if (!active) return;
        setAssets(data.assets || []);
        if (data.folder) setFolderName(data.folder);
        setCloudinaryConfigured(Boolean(data.cloudinaryConfigured));
        setError(data.error ?? null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Upload failed");
      await loadAssets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    if (!window.confirm(`Delete asset "${asset.publicId}" from Cloudinary?`))
      return;
    setError(null);
    try {
      const res = await fetch(
        `/api/upload?publicId=${encodeURIComponent(asset.publicId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Delete failed");
      setAssets((prev) => prev.filter((a) => a.publicId !== asset.publicId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const copyUrl = (asset: MediaAsset) => {
    navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredAssets = assets.filter((asset) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      asset.publicId.toLowerCase().includes(q) ||
      (asset.altText || "").toLowerCase().includes(q) ||
      (asset.format || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-extrabold text-[#1E293B]">
              Cloudinary Asset Library
            </h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-[11px] font-bold text-[#334155]">
              <FolderOpen className="w-3.5 h-3.5 text-[#CC0001]" />
              <span>Folder: {folderName}</span>
            </span>
          </div>
          <p className="text-xs text-[#64748B]">
            All storefront images (products, responsive carousel banners &amp; review avatars) are stored and managed inside one unified Cloudinary folder.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadAssets}
            disabled={loading}
            className="px-3 py-2 rounded-xl bg-[#F7F8FC] hover:bg-[#EEF2F7] border border-[#E2E8F0] text-[#334155] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-4 py-2 rounded-xl bg-[#CC0001] hover:bg-[#A80001] text-white text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60 shadow-sm shadow-[#CC0001]/20"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>{uploading ? "Uploading..." : "Upload Image"}</span>
          </button>
        </div>
      </div>

      {!cloudinaryConfigured && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
          <Cloud className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-extrabold">Cloudinary Credentials Not Configured Yet</div>
            <p>
              Add <code className="font-mono font-bold">CLOUDINARY_CLOUD_NAME</code>,{" "}
              <code className="font-mono font-bold">CLOUDINARY_API_KEY</code>, and{" "}
              <code className="font-mono font-bold">CLOUDINARY_API_SECRET</code> to{" "}
              <code className="font-mono font-bold">.env</code> and restart the Next.js server to activate live Cloudinary uploads.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] text-xs font-semibold text-[#CC0001] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Count Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search files inside "${folderName}"...`}
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-xl text-[#1E293B] placeholder-[#94A3B8] focus:border-[#CC0001] outline-none"
          />
        </div>
        <span className="text-xs font-semibold text-[#64748B]">
          Showing <strong className="text-[#1E293B]">{filteredAssets.length}</strong>{" "}
          {filteredAssets.length === 1 ? "asset" : "assets"} in{" "}
          <code className="font-mono text-[#CC0001]">{folderName}/</code>
        </span>
      </div>

      {/* Assets Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center text-xs text-[#64748B]">
          Loading assets from Cloudinary folder &ldquo;{folderName}&rdquo;...
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center space-y-2">
          <FolderOpen className="w-8 h-8 text-[#94A3B8] mx-auto" />
          <p className="text-sm font-bold text-[#1E293B]">
            No assets in &ldquo;{folderName}&rdquo; yet
          </p>
          <p className="text-xs text-[#64748B]">
            Upload images here or directly from Products, Carousel Banners, and Reviews — everything is stored in one single folder.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-2xs overflow-hidden flex flex-col justify-between transition-colors"
            >
              <div className="aspect-[4/3] bg-[#F7F8FC] overflow-hidden border-b border-[#F1F5F9]">
                <img
                  src={asset.url}
                  alt={asset.altText || asset.publicId}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-3 space-y-2">
                <div
                  className="text-[11px] font-bold text-[#1E293B] truncate"
                  title={asset.publicId}
                >
                  {asset.publicId.split("/").pop()}
                </div>
                <div className="text-[10px] text-[#64748B] flex items-center justify-between">
                  <span className="truncate font-mono">{asset.folder}</span>
                  {asset.width && asset.height ? (
                    <span className="shrink-0 ml-1">
                      {asset.width}×{asset.height}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset)}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-[#F1F5F9] hover:bg-[#CC0001] text-[#334155] hover:text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="w-3 h-3" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copy URL
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset)}
                    className="p-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#CC0001] hover:bg-[#FFF2F2] text-[#CC0001] cursor-pointer transition-colors"
                    title="Delete asset"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
