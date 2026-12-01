"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, User, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDevHint, setShowDevHint] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(
        (res) =>
          res.json() as Promise<{
            authenticated?: boolean;
            isUsingDefaultCredentials?: boolean;
          }>
      )
      .then((data) => {
        if (!active) return;
        if (data.authenticated) {
          router.replace("/admin");
          return;
        }
        setShowDevHint(Boolean(data.isUsingDefaultCredentials));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Sign in failed");
      }

      const params = new URLSearchParams(window.location.search);
      const nextParam = params.get("next");
      const targetPath =
        nextParam &&
        nextParam.startsWith("/admin") &&
        !nextParam.startsWith("/admin/login")
          ? nextParam
          : "/admin";

      router.push(targetPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/70 overflow-hidden border border-[#E2E8F0]">
        <div className="bg-white px-8 py-7 border-b border-[#E2E8F0] flex flex-col items-center text-center gap-3">
          <img
            src="/logo/Printkit%20Final%20Logo_page-0001.jpg"
            alt="PrintKit Logo"
            className="h-11 w-auto object-contain"
          />
          <h1 className="text-lg font-extrabold tracking-tight text-[#1E293B]">
            Admin Control Portal
          </h1>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Manage products, responsive banners, reviews, contact info &amp; Cloudinary assets
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] text-xs font-semibold text-[#ED1B23] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#334155] block">
              Admin Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-sm font-medium text-[#1E293B] focus:bg-white focus:border-[#ED1B23] focus:ring-2 focus:ring-[#ED1B23]/15 outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#334155] block">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-sm font-medium text-[#1E293B] focus:bg-white focus:border-[#ED1B23] focus:ring-2 focus:ring-[#ED1B23]/15 outline-none transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#ED1B23] hover:bg-[#C51017] text-white font-bold text-sm shadow-md shadow-[#ED1B23]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
          >
            <span>{loading ? "Signing in..." : "Sign In to Admin Panel"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {showDevHint && (
            <div className="p-3.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-[11px] text-[#475569] space-y-1">
              <div className="font-bold text-[#1E293B] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#247A45]" />
                Local Development Default Credentials
              </div>
              <p>
                If <code className="font-mono text-[#1E293B]">ADMIN_PASSWORD</code> is not set in{" "}
                <code className="font-mono text-[#1E293B]">.env</code>, use{" "}
                <code className="font-mono font-bold text-[#1E293B]">admin</code> /{" "}
                <code className="font-mono font-bold text-[#1E293B]">admin123</code>.
              </p>
            </div>
          )}

          <div className="text-center pt-1">
            <Link
              href="/"
              className="text-xs font-semibold text-[#64748B] hover:text-[#ED1B23] transition-colors"
            >
              ← Back to PrintKit Storefront
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
