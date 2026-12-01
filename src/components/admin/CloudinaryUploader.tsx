"use client";

import React, { useRef, useState } from "react";
import {
  Upload,
  X,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FolderOpen,
} from "lucide-react";
import type { MediaAsset } from "@/types/cms";

interface CloudinaryUploaderProps {
  label: string;
  hint?: string;
  folder?: string;
  value: string;
  publicId?: string;
  onChange: (url: string, publicId: string) => void;
  previewAspect?: string;
  objectFit?: "cover" | "contain";
}

export function CloudinaryUploader({
  label,
  hint,
  value,
  publicId = "",
  onChange,
  previewAspect = "aspect-[16/9]",
  objectFit = "cover",
}: CloudinaryUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFolder, setUploadedFolder] = useState<string | null>(null);

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryAssets, setLibraryAssets] = useState<MediaAsset[]>([]);
  const [libraryFolder, setLibraryFolder] = useState("printkit");
  const [libraryError, setLibraryError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);
    setUploadedFolder(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        asset?: { url: string; publicId: string; folder?: string };
        error?: string;
      };

      if (!res.ok || !data.asset) {
        throw new Error(data.error || "Upload failed");
      }

      onChange(data.asset.url, data.asset.publicId);
      setUploadedFolder(data.asset.folder || "printkit");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const openLibrary = async () => {
    setLibraryOpen(true);
    setLibraryLoading(true);
    setLibraryError(null);
    try {
      const res = await fetch("/api/upload", { cache: "no-store" });
      const data = (await res.json()) as {
        assets?: MediaAsset[];
        folder?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to load Cloudinary assets");
      }
      setLibraryAssets(data.assets ?? []);
      if (data.folder) setLibraryFolder(data.folder);
    } catch (err) {
      setLibraryError(
        err instanceof Error ? err.message : "Failed to load library"
      );
    } finally {
      setLibraryLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-[#1E293B]">{label}</label>
        {hint && (
          <span className="text-[10px] font-medium text-[#64748B]">{hint}</span>
        )}
      </div>

      {/* Preview Box */}
      <div
        className={`relative w-full ${previewAspect} rounded-xl border border-[#E2E8F0] bg-[#F7F8FC] overflow-hidden flex items-center justify-center group`}
      >
        {value ? (
          <>
            <img
              src={value}
              alt={label}
              className={`w-full h-full ${objectFit === "contain" ? "object-contain p-1" : "object-cover"}`}
            />
            <button
              type="button"
              onClick={() => onChange("", "")}
              title="Remove image"
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 hover:bg-[#ED1B23] text-[#334155] hover:text-white border border-[#E2E8F0] hover:border-[#ED1B23] shadow-sm flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-[#64748B] p-4 text-center">
            <ImageIcon className="w-7 h-7 mb-1 text-[#94A3B8]" />
            <span className="text-[11px] font-medium">No image selected</span>
          </div>
        )}

        {isUploading && (
          <div className="absolute inset-0 bg-white/85 backdrop-blur-xs flex flex-col items-center justify-center text-[#1E293B] gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#ED1B23]" />
            <span className="text-xs font-semibold">
              Uploading to Cloudinary...
            </span>
          </div>
        )}
      </div>

      {/* Controls: Upload Button + Library Picker + Manual URL Input */}
      <div className="flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="px-3 py-2 rounded-lg bg-[#ED1B23] hover:bg-[#C51017] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-60 shadow-2xs"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload</span>
        </button>

        <button
          type="button"
          onClick={openLibrary}
          title="Choose from Cloudinary Media Library"
          className="px-2.5 py-2 rounded-lg bg-[#F1F5F9] hover:bg-[#FFF2F2] border border-[#E2E8F0] hover:border-[#ED1B23] text-[#334155] hover:text-[#ED1B23] text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Library</span>
        </button>

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value, publicId)}
          placeholder="Or paste image URL (/carousel/... or https://res.cloudinary.com/...)"
          className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs text-[#1E293B] placeholder-[#94A3B8] focus:border-[#ED1B23] outline-none"
        />
      </div>

      {uploadedFolder && (
        <p className="text-[11px] text-[#247A45] font-medium flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Uploaded to Cloudinary folder ({uploadedFolder})
        </p>
      )}

      {error && (
        <p className="text-[11px] text-[#ED1B23] font-medium flex items-start gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </p>
      )}

      {/* Cloudinary Media Library Modal — Light Theme */}
      {libraryOpen && (
        <div
          className="fixed inset-0 z-[70] bg-slate-900/35 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLibraryOpen(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col shadow-2xl border border-[#E2E8F0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#F7F8FC] border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h4 className="text-sm font-extrabold text-[#1E293B]">
                  Select from Cloudinary ({libraryFolder}/)
                </h4>
                <p className="text-[11px] text-[#64748B]">
                  Reuse any previously uploaded asset from your single Cloudinary folder
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="p-1.5 rounded-full bg-white border border-[#E2E8F0] hover:border-[#ED1B23] text-[#475569] hover:text-[#ED1B23] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 bg-white">
              {libraryLoading ? (
                <div className="py-12 text-center text-xs text-[#64748B]">
                  Loading Cloudinary assets...
                </div>
              ) : libraryError ? (
                <div className="py-8 text-center text-xs text-[#ED1B23] font-semibold">
                  {libraryError}
                </div>
              ) : libraryAssets.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#64748B]">
                  No assets in &ldquo;{libraryFolder}&rdquo; yet. Click{" "}
                  <strong>Upload</strong> to add your first image.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {libraryAssets.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        onChange(asset.url, asset.publicId);
                        setUploadedFolder(null);
                        setLibraryOpen(false);
                      }}
                      className="text-left rounded-xl border border-[#E2E8F0] hover:border-[#ED1B23] overflow-hidden bg-[#F7F8FC] transition-colors cursor-pointer group"
                    >
                      <div className="h-24 bg-white overflow-hidden">
                        <img
                          src={asset.url}
                          alt={asset.altText || asset.publicId}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="p-2">
                        <div className="text-[11px] font-bold text-[#1E293B] truncate">
                          {asset.publicId.split("/").pop()}
                        </div>
                        <div className="text-[10px] text-[#64748B] truncate font-mono">
                          {asset.folder}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
