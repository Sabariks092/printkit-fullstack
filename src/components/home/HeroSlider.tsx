"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  Tag,
  ArrowRight,
  Sparkles,
  Award,
  Zap,
  CheckCircle2,
  Layers,
  Printer,
  FileText,
  Frame,
  Palette,
  Package,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_CAROUSEL_SLIDES } from "@/data/defaults";
import { scrollToElementId } from "@/utils/scrollHelper";
import type { CarouselBadgeIconName, CarouselSlide } from "@/types/cms";

const BADGE_ICON_MAP: Record<CarouselBadgeIconName, LucideIcon> = {
  FileText,
  Layers,
  Award,
  Zap,
  Sparkles,
  ShieldCheck,
  Truck,
  Tag,
  Frame,
  CheckCircle2,
  Palette,
  Printer,
  Package,
};

interface HeroSliderProps {
  slides?: CarouselSlide[];
}

export function HeroSlider({ slides = DEFAULT_CAROUSEL_SLIDES }: HeroSliderProps) {
  const router = useRouter();
  const activeSlides = slides.length > 0 ? slides : DEFAULT_CAROUSEL_SLIDES;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying] = useState(true);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const autoPlayTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSlides = activeSlides.length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (isPlaying && !isHovered && totalSlides > 1) {
      autoPlayTimerRef.current = setInterval(() => {
        nextSlide();
      }, 6000);
    }

    return () => {
      if (autoPlayTimerRef.current) {
        clearInterval(autoPlayTimerRef.current);
      }
    };
  }, [isPlaying, isHovered, nextSlide, currentSlide, totalSlides]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        prevSlide();
      } else if (e.key === "ArrowRight") {
        nextSlide();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX);
    setTouchEndX(null);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const distance = touchStartX - touchEndX;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      nextSlide();
    } else if (distance < -minSwipeDistance) {
      prevSlide();
    }
  };

  const handleCtaNavigation = (link?: string) => {
    const target = (link || "#products").trim();
    if (target.startsWith("#")) {
      scrollToElementId(target.slice(1));
    } else if (target.startsWith("http")) {
      window.open(target, "_blank", "noopener,noreferrer");
    } else {
      router.push(target);
    }
  };

  return (
    <section
      className="relative w-full shrink-0 bg-[#0F1117] text-white overflow-hidden font-sans select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-label="Product Showcase Carousel"
    >
      {/* Aspect-Ratio Lock Spacer: 2400x503 on Desktop (>=1024px), 1024x540 on Tablet, 640x720 on Mobile */}
      <div className="hero-carousel-spacer pointer-events-none" aria-hidden="true" />

      {/* 1. SLIDING CAROUSEL TRACK — Locked inside the exact ratio frame */}
      <div
        className="absolute inset-0 flex w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {activeSlides.map((slide) => {
          const desktopImg = slide.imageDesktopUrl || "/carousel/brochure-carousel.png";
          const tabletImg = slide.imageTabletUrl || desktopImg;
          const mobileImg = slide.imageMobileUrl || tabletImg;

          return (
            <div
              key={slide.id}
              className="relative w-full h-full shrink-0 min-w-full overflow-hidden"
            >
              {/* Responsive Background Image per Device Breakpoint (Large 2400x503 / Tablet 1024x540 / Mobile 640x720) */}
              <picture className="block absolute inset-0 w-full h-full z-0 pointer-events-none">
                <source media="(min-width: 1024px)" srcSet={desktopImg} />
                <source media="(min-width: 640px)" srcSet={tabletImg} />
                <img
                  src={mobileImg}
                  alt={`${slide.titleWhite} ${slide.titleRed}`.trim()}
                  className="block w-full h-full object-cover object-center"
                />
              </picture>

              {/* Mobile background dark overlay */}
              <div className="absolute inset-0 bg-[#0F1117]/75 sm:hidden z-0 pointer-events-none" />

              {/* Smooth Left-Side Dark Gradient Mask for Tablet & Desktop */}
              <div
                className="absolute inset-0 z-0 pointer-events-none hidden sm:block"
                style={{
                  background:
                    "linear-gradient(to right, #0F1117 0%, #0F1117 20%, rgba(15, 17, 23, 0.88) 34%, rgba(15, 17, 23, 0.35) 46%, rgba(15, 17, 23, 0) 56%)",
                }}
              />
              {/* Subtle bottom edge gradient */}
              <div
                className="absolute inset-x-0 bottom-0 h-16 z-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to top, rgba(15, 17, 23, 0.55) 0%, transparent 100%)",
                }}
              />

              {/* Slide Content Container — Absolutely overlaid so aspect ratio is never distorted */}
              <div className="absolute inset-0 z-10 flex items-center pb-6 sm:pb-7 lg:pb-5 xl:pb-6">
                <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-14 w-full">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
                    {/* LEFT SIDE CONTENT */}
                    <div className="lg:col-span-6 max-w-xl flex flex-col items-center text-center sm:items-start sm:text-left gap-2.5 sm:gap-3 lg:gap-1.5 xl:gap-2.5 2xl:gap-4">
                      <div className="space-y-1">
                        <h1 className="text-[22px] sm:text-3xl lg:text-2xl xl:text-4xl 2xl:text-5xl font-extrabold tracking-tight leading-[1.15] sm:leading-[1.12] text-white">
                          {slide.titleWhite}{" "}
                          <span className="text-[#ED1B23] drop-shadow-[0_2px_12px_rgba(237,27,35,0.4)] block sm:inline mt-0.5 sm:mt-0">
                            {slide.titleRed}
                          </span>
                        </h1>
                      </div>

                      <p className="text-xs sm:text-sm lg:text-xs xl:text-sm 2xl:text-base text-slate-200 max-w-md sm:max-w-xl leading-relaxed font-normal line-clamp-3 sm:line-clamp-2">
                        {slide.description}
                      </p>

                      {/* Desktop/Tablet CTA Buttons */}
                      <div className="hidden md:block">
                        <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 pt-1 w-full sm:w-auto">
                          <Button
                            variant="primary"
                            size="lg"
                            onClick={() => handleCtaNavigation(slide.primaryCtaLink)}
                            className="bg-[#ED1B23] hover:bg-[#C51017] text-white font-bold rounded-[10px] px-4 xl:px-6 py-2 xl:py-2.5 text-xs xl:text-sm shadow-xl shadow-[#ED1B23]/30 transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center gap-2 w-full max-w-xs sm:w-auto"
                          >
                            <span>{slide.primaryCta}</span>
                            <ArrowRight className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                          </Button>

                          <button
                            type="button"
                            onClick={() => handleCtaNavigation(slide.secondaryCtaLink)}
                            className="h-8 xl:h-10 px-4 xl:px-5 text-xs xl:text-sm font-semibold rounded-[10px] border border-white/30 bg-black/40 hover:bg-white/15 text-white backdrop-blur-md transition-all hover:border-white/60 active:scale-95 cursor-pointer flex items-center justify-center gap-2 w-full max-w-xs sm:w-auto"
                          >
                            <span>{slide.secondaryCta}</span>
                          </button>
                        </div>
                      </div>

                      {/* Trust Badges / Specifications Row (shown on tablet & wide desktop where vertical height fits cleanly) */}
                      {slide.badges && slide.badges.length > 0 && (
                        <div className="hidden sm:grid lg:hidden 2xl:grid sm:grid-cols-3 gap-2.5 sm:gap-3 xl:gap-5 pt-2.5 xl:pt-3 border-t border-white/15 w-full max-w-2xl text-xs text-slate-300">
                          {slide.badges.map((badge, bIdx) => {
                            const BadgeIcon = BADGE_ICON_MAP[badge.icon] || ShieldCheck;
                            return (
                              <div
                                key={bIdx}
                                className="flex items-center justify-center sm:justify-start sm:items-start gap-2"
                              >
                                <div className="w-7 h-7 xl:w-8 xl:h-8 rounded-lg bg-[#ED1B23]/20 border border-[#ED1B23]/40 flex items-center justify-center text-[#ED1B23] shrink-0">
                                  <BadgeIcon className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                                </div>
                                <div className="text-left min-w-0">
                                  <div className="font-bold text-white text-[11px] xl:text-sm leading-tight truncate">
                                    {badge.title}
                                  </div>
                                  <div className="text-slate-300 text-[10px] xl:text-[11px] mt-0.5 leading-tight line-clamp-1">
                                    {badge.sub}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Mobile CTA Buttons */}
                      <div className="md:hidden block w-full pt-1">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 w-full">
                          <Button
                            variant="primary"
                            size="lg"
                            onClick={() => handleCtaNavigation(slide.primaryCtaLink)}
                            className="bg-[#ED1B23] hover:bg-[#C51017] text-white font-bold rounded-[10px] px-5 py-2.5 text-xs shadow-xl shadow-[#ED1B23]/30 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <span>{slide.primaryCta}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Button>

                          <button
                            type="button"
                            onClick={() => handleCtaNavigation(slide.secondaryCtaLink)}
                            className="h-9 px-4 text-xs font-semibold rounded-[10px] border border-white/30 bg-black/40 hover:bg-white/15 text-white backdrop-blur-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <span>{slide.secondaryCta}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Left / Right Arrow Buttons */}
      {totalSlides > 1 && (
        <>
          <button
  onClick={prevSlide}
  aria-label="Previous Slide"
  className="absolute left-2 sm:left-4 lg:left-6 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white hidden sm:flex items-center justify-center shadow-[0_8px_32px_0_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.6)] transition-all hover:scale-110 active:scale-95 cursor-pointer z-30 border border-white/30"
>
  <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6 drop-shadow-sm" />
</button>

<button
  onClick={nextSlide}
  aria-label="Next Slide"
  className="absolute right-2 sm:right-4 lg:right-6 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white hidden sm:flex items-center justify-center shadow-[0_8px_32px_0_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.6)] transition-all hover:scale-110 active:scale-95 cursor-pointer z-30 border border-white/30"
>
  <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6 drop-shadow-sm" />
</button>


          {/* Subtle bottom slide indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
            {activeSlides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  currentSlide === idx
                    ? "w-7 bg-[#ED1B23]"
                    : "w-2 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        </>
      )}

      {/* Top Animated Auto-play Progress Bar */}
      {isPlaying && !isHovered && totalSlides > 1 && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-white/10 z-30 overflow-hidden">
          <div
            key={currentSlide}
            className="h-full bg-[#ED1B23] transition-all duration-[6000ms] ease-linear w-full origin-left animate-[progress_6s_linear]"
            style={{
              animation: "progress 6s linear infinite",
            }}
          />
        </div>
      )}
    </section>
  );
}

export default HeroSlider;
