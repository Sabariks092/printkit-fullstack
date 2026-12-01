"use client";

import React, { useState } from "react";
import { Star, X } from "lucide-react";
import { DEFAULT_REVIEWS, DEFAULT_SITE_SETTINGS } from "@/data/defaults";
import type { GoogleReviewItem, SiteSettings } from "@/types/cms";

export function GoogleGIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
        fill="#4285F4"
      />
      <path
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.29v3.15C3.26 21.3 7.31 24 12 24z"
        fill="#34A853"
      />
      <path
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.29C.47 8.2.01 10.05.01 12s.46 3.8 1.28 5.42l3.99-3.15z"
        fill="#FBBC05"
      />
      <path
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.58l3.99 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
        fill="#EA4335"
      />
    </svg>
  );
}

interface GoogleReviewsProps {
  reviews?: GoogleReviewItem[];
  settings?: SiteSettings;
  googleRating?: string;
  googleReviewCount?: number;
  googleReviewUrl?: string;
}

export function GoogleReviews({
  reviews = DEFAULT_REVIEWS,
  settings,
  googleRating,
  googleReviewCount,
  googleReviewUrl,
}: GoogleReviewsProps) {
  const resolvedRating = googleRating ?? settings?.googleRating ?? DEFAULT_SITE_SETTINGS.googleRating;
  const resolvedReviewCount = googleReviewCount ?? settings?.googleReviewCount ?? DEFAULT_SITE_SETTINGS.googleReviewCount;
  const resolvedReviewUrl = googleReviewUrl ?? settings?.googleReviewUrl ?? DEFAULT_SITE_SETTINGS.googleReviewUrl;
  const [selectedReview, setSelectedReview] = useState<GoogleReviewItem | null>(null);
  const activeReviews = reviews.length > 0 ? reviews : DEFAULT_REVIEWS;
  const marqueeReviews = [...activeReviews, ...activeReviews];

  return (
    <section
      id="reviews"
      className="relative w-full bg-[#F7F8FC] py-10 sm:py-14 lg:py-20 font-sans overflow-hidden border-b border-[#E5E7EB]"
    >
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Centered Rating Widget */}
        <div className="flex justify-center mb-6 sm:mb-8">
          <div className="inline-flex flex-wrap items-center justify-center bg-white border border-[#E5E7EB] rounded-xl shadow-xs px-3.5 sm:px-4 py-2 gap-3 sm:gap-3.5">
            <div className="flex items-center gap-2 pr-3.5 border-r border-[#E5E7EB]">
              <GoogleGIcon className="w-5 h-5" />
              <span className="text-sm font-semibold text-[#0F1117]">Reviews</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-xl font-bold text-[#0F1117] leading-none">
                {resolvedRating || "4.8"}
              </span>
              <div className="flex flex-col">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  ))}
                </div>
                <span className="text-[10px] text-[#6B7280] font-medium leading-tight">
                  {resolvedReviewCount > 0 ? `${resolvedReviewCount}+ verified reviews` : "verified reviews"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* INFINITE MARQUEE CAROUSEL TRACK */}
        <div className="relative w-full overflow-hidden group">
          <div className="absolute left-0 top-0 bottom-0 w-6 sm:w-12 bg-gradient-to-r from-[#F7F8FC] to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-6 sm:w-12 bg-gradient-to-l from-[#F7F8FC] to-transparent z-10 pointer-events-none" />

          <div className="flex gap-3.5 sm:gap-5 w-max animate-marquee hover:[animation-play-state:paused] py-2">
            {marqueeReviews.map((rev, index) => (
              <div
                key={`${rev.id}-${index}`}
                className="w-[260px] sm:w-[310px] shrink-0 bg-white rounded-2xl p-4 sm:p-5 border border-[#E5E7EB] shadow-2xs hover:shadow-md transition-all flex flex-col justify-between select-none"
              >
                <div>
                  <div className="flex items-start justify-between gap-2.5 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        {rev.avatarUrl ? (
                          <img
                            src={rev.avatarUrl}
                            alt={rev.name}
                            className="w-10 h-10 rounded-full object-cover shadow-2xs"
                          />
                        ) : (
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-2xs"
                            style={{ backgroundColor: rev.bgColor || "#4285F4" }}
                          >
                            {rev.initials}
                          </div>
                        )}
                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#EA4335] text-white flex items-center justify-center border border-white shadow-2xs">
                          <Star className="w-2.5 h-2.5 fill-white text-white" />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold text-[#0F1117] truncate">
                          {rev.name}
                        </h4>
                        <div className="flex items-center gap-1 text-[11px] text-[#6B7280]">
                          <GoogleGIcon className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            {rev.reviewDate ? `Google • ${rev.reviewDate}` : "Google Review"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="text-neutral-200 text-3xl font-serif leading-none select-none">
                      “
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5 mb-2.5">
                    {[...Array(Math.min(5, Math.max(1, rev.rating)))].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    ))}
                  </div>

                  <p className="text-[14px] text-[#555555] leading-relaxed line-clamp-3 font-normal">
                    {rev.comment}
                  </p>

                  <button
                    type="button"
                    onClick={() => setSelectedReview(rev)}
                    className="text-[11px] font-semibold text-[#1A73E8] hover:underline flex items-center gap-1 mt-2 cursor-pointer"
                  >
                    <span>Read more</span>
                    <span className="text-[8px]">▼</span>
                  </button>
                </div>

                <div className="pt-3 mt-4 border-t border-neutral-100 flex items-center gap-1.5 text-[11px] text-[#6B7280]">
                  <GoogleGIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Posted on Google</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Centered "Write a Review on Google" Button */}
        <div className="flex justify-center mt-8">
          <a
            href={resolvedReviewUrl || "https://google.com"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white border border-[#E5E7EB] hover:border-neutral-400 hover:bg-[#F8F9FB] text-[15px] font-semibold text-[#0F1117] shadow-xs hover:shadow-md transition-all cursor-pointer active:scale-95"
          >
            <GoogleGIcon className="w-4 h-4" />
            <span>Write a Review on Google</span>
          </a>
        </div>
      </div>

      {/* Read More Modal */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs font-sans">
          <div className="relative w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl border border-neutral-200 space-y-4">
            <button
              type="button"
              onClick={() => setSelectedReview(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-[#0F1117] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              {selectedReview.avatarUrl ? (
                <img
                  src={selectedReview.avatarUrl}
                  alt={selectedReview.name}
                  className="w-11 h-11 rounded-full object-cover shadow-xs"
                />
              ) : (
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-xs"
                  style={{ backgroundColor: selectedReview.bgColor || "#4285F4" }}
                >
                  {selectedReview.initials}
                </div>
              )}
              <div>
                <h4 className="text-base font-bold text-[#0F1117]">{selectedReview.name}</h4>
                <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                  <GoogleGIcon className="w-3.5 h-3.5" />
                  <span>{selectedReview.reviewDate || "Google Review"}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-0.5">
              {[...Array(Math.min(5, Math.max(1, selectedReview.rating)))].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
              ))}
            </div>

            <p className="text-sm text-[#555555] leading-relaxed">{selectedReview.comment}</p>

            <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-[#6B7280]">
              <div className="flex items-center gap-1.5">
                <GoogleGIcon className="w-3.5 h-3.5" />
                <span>Posted on Google</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReview(null)}
                className="px-4 py-1.5 rounded-full bg-[#0F1117] hover:bg-[#ED1B23] text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default GoogleReviews;
