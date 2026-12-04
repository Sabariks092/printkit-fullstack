"use client";

import React, { useState, useEffect } from "react";
import { Star, X, SquarePen } from "lucide-react";
import { GoogleGIcon } from "./GoogleReviews";
import { DEFAULT_REVIEWS, DEFAULT_SITE_SETTINGS } from "@/data/defaults";
import type { GoogleReviewItem, SiteSettings } from "@/types/cms";

interface FloatingReviewsWidgetProps {
  reviews?: GoogleReviewItem[];
  settings?: SiteSettings;
}

const FALLBACK_AVATAR_COLORS = [
  "#1A73E8",
  "#EA4335",
  "#34A853",
  "#F4B400",
  "#8E24AA",
  "#00897B",
  "#E91E63",
  "#F57C00",
];

function getGoogleMapsLocationUrl(settings: SiteSettings): string {
  const mapsUrl = settings.mapDirectionsUrl?.trim();
  const reviewUrl = settings.googleReviewUrl?.trim();

  const isGenericMaps =
    !mapsUrl ||
    mapsUrl === "https://maps.google.com" ||
    mapsUrl === "https://maps.google.com/";
  const isGenericReview =
    !reviewUrl ||
    reviewUrl === "https://google.com" ||
    reviewUrl === "https://google.com/";

  if (!isGenericMaps) return mapsUrl!;
  if (!isGenericReview) return reviewUrl!;

  if (settings.latitude?.trim() && settings.longitude?.trim()) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${settings.latitude.trim()},${settings.longitude.trim()}`
    )}`;
  }

  const query = `${settings.businessName || "PrintKit"} ${settings.address || ""}`.trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function FloatingReviewsWidget({
  reviews = DEFAULT_REVIEWS,
  settings = DEFAULT_SITE_SETTINGS,
}: FloatingReviewsWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);

  const activeReviews = reviews.length > 0 ? reviews : DEFAULT_REVIEWS;
  const ratingDisplay = settings.googleRating || "4.9";
  const mapsShopUrl = getGoogleMapsLocationUrl(settings);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      {/* Fixed Left-Center Vertical Reviews Tab */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open Customer Reviews"
        className="fixed left-0 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center justify-center gap-2 bg-[#CC0001] hover:bg-[#A80001] active:bg-[#8A0001] text-white py-3.5 px-2 sm:py-4 sm:px-2.5 rounded-r-xl shadow-[2px_4px_18px_rgba(204,0,1,0.35)] hover:shadow-[4px_6px_22px_rgba(204,0,1,0.45)] transition-all cursor-pointer select-none group"
      >
        <span className="[writing-mode:vertical-rl] rotate-180 text-[12px] sm:text-[13px] font-bold tracking-wide leading-none">
          Reviews
        </span>
        <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-white text-white shrink-0 group-hover:scale-110 transition-transform" />
      </button>

      {/* Google Reviews Popup Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0E0F09]/60 backdrop-blur-xs font-sans"
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Google Customer Reviews"
        >
          <div
            className="relative w-full max-w-4xl max-h-[88vh] sm:max-h-[84vh] bg-white rounded-2xl shadow-2xl border border-[#E5E7EB] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-4 border-b border-[#E5E7EB] bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <GoogleGIcon className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
                <div>
                  <div className="text-sm sm:text-base font-bold text-[#0E0F09] leading-tight">
                    Rating
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-xs sm:text-sm font-extrabold text-[#0E0F09]">
                      {ratingDisplay}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-[#FBBC05] text-[#FBBC05]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <a
                  href={mapsShopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-[#CC0001] hover:bg-[#A80001] active:bg-[#8A0001] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
                >
                  <SquarePen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span>Write Review</span>
                </a>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close reviews modal"
                  className="w-8 h-8 rounded-lg text-[#64748B] hover:text-[#0E0F09] hover:bg-[#F3F4F6] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable 2-Column Reviews Grid */}
            <div
              className="flex-1 overflow-y-auto p-4 sm:p-6 bg-white"
              data-lenis-prevent
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {activeReviews.map((review, index) => {
                  const avatarBg =
                    review.bgColor ||
                    FALLBACK_AVATAR_COLORS[index % FALLBACK_AVATAR_COLORS.length];

                  return (
                    <article
                      key={review.id}
                      className="bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] rounded-xl p-4 sm:p-5 shadow-[0_1px_4px_rgba(15,23,42,0.03)] transition-colors flex flex-col gap-2.5"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          {review.avatarUrl ? (
                            <img
                              src={review.avatarUrl}
                              alt={review.name}
                              className="w-10 h-10 rounded-full object-cover shrink-0"
                            />
                          ) : (
                            <div
                              className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                              style={{ backgroundColor: avatarBg }}
                            >
                              {review.initials}
                            </div>
                          )}

                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-[#0E0F09] truncate leading-snug">
                              {review.name}
                            </h4>
                            <p className="text-[11px] text-[#6B7280] truncate mt-0.5">
                              Verified Customer
                              {review.reviewDate ? ` • ${review.reviewDate}` : ""}
                            </p>
                          </div>
                        </div>

                        <GoogleGIcon className="w-4 h-4 shrink-0" />
                      </div>

                      <div className="flex items-center gap-0.5">
                        {[...Array(Math.min(5, Math.max(1, review.rating)))].map(
                          (_, i) => (
                            <Star
                              key={i}
                              className="w-3.5 h-3.5 fill-[#FBBC05] text-[#FBBC05]"
                            />
                          )
                        )}
                      </div>

                      <p className="text-[13px] text-[#334155] leading-relaxed font-normal">
                        {review.comment}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default FloatingReviewsWidget;
