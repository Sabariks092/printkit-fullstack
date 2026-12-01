import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

export function getCloudinaryFolder(): string {
  const configured = process.env.CLOUDINARY_FOLDER?.trim() || "printkit";
  const cleaned = configured.replace(/^\/+|\/+$/g, "");
  return cleaned || "printkit";
}

interface ResolvedCloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

function resolveCloudinaryConfig(): ResolvedCloudinaryConfig | null {
  let cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || "";
  let apiKey = process.env.CLOUDINARY_API_KEY?.trim() || "";
  let apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || "";

  // Also support standard CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
  const rawUrl = process.env.CLOUDINARY_URL?.trim();
  if ((!cloudName || !apiKey || !apiSecret) && rawUrl?.startsWith("cloudinary://")) {
    try {
      const parsed = new URL(rawUrl);
      cloudName = cloudName || parsed.hostname;
      apiKey = apiKey || decodeURIComponent(parsed.username);
      apiSecret = apiSecret || decodeURIComponent(parsed.password);
    } catch {
      // Ignore malformed CLOUDINARY_URL
    }
  }

  if (!cloudName || !apiKey || !apiSecret) return null;
  if (
    cloudName === "your_cloud_name" ||
    apiKey === "your_api_key" ||
    apiSecret === "your_api_secret"
  ) {
    return null;
  }

  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  return resolveCloudinaryConfig() !== null;
}

export function getCloudinaryCloudName(): string | null {
  return resolveCloudinaryConfig()?.cloudName ?? null;
}

function configureCloudinary() {
  const cfg = resolveCloudinaryConfig();
  if (!cfg) {
    throw new Error(
      "Cloudinary credentials are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET (or CLOUDINARY_URL) in .env."
    );
  }
  cloudinary.config({
    cloud_name: cfg.cloudName,
    api_key: cfg.apiKey,
    api_secret: cfg.apiSecret,
    secure: true,
  });
}

export async function pingCloudinary(): Promise<{ ok: boolean; error?: string }> {
  if (!isCloudinaryConfigured()) {
    return { ok: false, error: "Cloudinary credentials are not configured." };
  }
  try {
    configureCloudinary();
    const res = await cloudinary.api.ping();
    return { ok: res?.status === "ok" };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to reach Cloudinary API.",
    };
  }
}

export interface CloudinaryUploadResult {
  publicId: string;
  url: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  folder: string;
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  options: {
    publicId?: string;
  } = {}
): Promise<CloudinaryUploadResult> {
  configureCloudinary();

  // Always store every asset in ONE single dedicated Cloudinary folder (never root)
  const folder = getCloudinaryFolder();

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        asset_folder: folder,
        use_asset_folder_as_public_id_prefix: true,
        public_id: options.publicId,
        resource_type: "image",
        overwrite: true,
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, res) => {
        if (error || !res) {
          reject(error ?? new Error("Cloudinary upload returned empty response"));
          return;
        }
        resolve(res);
      }
    );

    uploadStream.end(buffer);
  });

  return {
    publicId: result.public_id,
    url: result.secure_url,
    format: result.format,
    width: result.width,
    height: result.height,
    bytes: result.bytes,
    folder,
  };
}

export async function deleteFromCloudinary(publicId: string): Promise<void> {
  if (!publicId || !isCloudinaryConfigured()) return;
  configureCloudinary();
  await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}

export interface CloudinaryListedAsset extends CloudinaryUploadResult {
  createdAt: string;
}

function mapCloudinaryResource(
  r: Record<string, unknown>,
  folder: string
): CloudinaryListedAsset {
  return {
    publicId: String(r.public_id ?? ""),
    url: String(r.secure_url ?? ""),
    format: String(r.format ?? ""),
    width: Number(r.width ?? 0),
    height: Number(r.height ?? 0),
    bytes: Number(r.bytes ?? 0),
    folder: String(r.asset_folder ?? r.folder ?? folder),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

export async function listCloudinaryFolder(): Promise<CloudinaryListedAsset[]> {
  configureCloudinary();
  const folder = getCloudinaryFolder();

  // Support both Dynamic Folder Mode (resources_by_asset_folder) and Fixed Folder Mode (prefix)
  try {
    const dynamicRes = await cloudinary.api.resources_by_asset_folder(folder, {
      max_results: 100,
    });
    const list = (dynamicRes.resources || []) as Record<string, unknown>[];
    if (list.length > 0) {
      return list.map((r) => mapCloudinaryResource(r, folder));
    }
  } catch {
    // Fall back to prefix query if Dynamic Folder Mode API is unavailable or folder not created yet
  }

  try {
    const fixedRes = await cloudinary.api.resources({
      type: "upload",
      prefix: `${folder}/`,
      max_results: 100,
    });
    const list = (fixedRes.resources || []) as Record<string, unknown>[];
    return list.map((r) => mapCloudinaryResource(r, folder));
  } catch {
    return [];
  }
}
