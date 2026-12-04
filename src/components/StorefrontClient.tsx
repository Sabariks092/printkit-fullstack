"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { setGlobalLenis } from "@/utils/scrollHelper";
import { Header } from "@/components/navigation/header";
import { Footer } from "@/components/navigation/footer";
import { HeroSlider } from "@/components/home/HeroSlider";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ProductTitleRow } from "@/components/home/ProductTitleRow";
import { GoogleReviews } from "@/components/home/GoogleReviews";
import { TrustHighlights } from "@/components/home/TrustHighlights";
import { FloatingReviewsWidget } from "@/components/home/FloatingReviewsWidget";
import type { StorefrontData } from "@/types/cms";

interface StorefrontClientProps {
  data: StorefrontData;
}

export function StorefrontClient({ data }: StorefrontClientProps) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    setGlobalLenis(lenis);

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      setGlobalLenis(null);
      lenis.destroy();
    };
  }, []);

  const marqueeItems = data.products.map((p) => ({
    id: p.id,
    name: p.name,
  }));

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#333333] flex flex-col font-sans selection:bg-[#CC0001] selection:text-white">
      {/* 1. Navigation Header */}
      <Header products={data.products} settings={data.settings} />

      {/* 2. Responsive Hero Carousel (Large / Tablet / Small Screen Images) */}
      <HeroSlider slides={data.carouselSlides} />

      {/* 3. Dynamic Product Cards Grid (6 Card Types System) */}
      <div className="relative w-full bg-white">
        <ProductGrid
          products={data.products}
          categories={data.categories}
          settings={data.settings}
        />
      </div>

      {/* 4. Infinite Product Title Marquee Banner */}
      <ProductTitleRow
        items={marqueeItems.length > 0 ? marqueeItems : undefined}
        variant="light"
        speedDuration={30}
      />

      {/* 5. Google Reviews Marquee Section */}
      <GoogleReviews reviews={data.reviews} settings={data.settings} />

      {/* 6. Trust Highlights Bar (Above Footer) */}
      <TrustHighlights />

      {/* 7. Footer */}
      <Footer settings={data.settings} />

      {/* Floating Left-Center Reviews Button & Google Reviews Modal */}
      <FloatingReviewsWidget reviews={data.reviews} settings={data.settings} />
    </div>
  );
}
