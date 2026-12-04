"use client";

import React from "react";
import { scrollToProductCard } from "@/utils/scrollHelper";

export interface ProductTitleItem {
  id: string;
  name: string;
  isCategoryHeader?: boolean;
}

export const DEFAULT_PRODUCT_TITLES: ProductTitleItem[] = [
  { id: "business-cards", name: "Business Cards" },
  { id: "certificates", name: "Certificates" },
  { id: "letterhead", name: "Letterhead" },
  { id: "bill-books", name: "Bill Books" },
  { id: "flyers-pamphlets", name: "Flyers / Pamphlets" },
  { id: "brochures", name: "Brochures" },
  { id: "sticker-label", name: "Sticker / Label" },
  { id: "rollup-standee", name: "Roll Up Standee" },
  { id: "flex-banners", name: "Flex Banners" },
  { id: "sunpack-pole-flex", name: "Sunpack / Pole Flex" },
  { id: "foam-board", name: "Foam Board" },
  { id: "digital-wall-poster", name: "Digital Wall Poster" },
  { id: "invitation-cards", name: "Invitation Cards" },
  { id: "led-clip-on-signage", name: "LED Clip-on Signage" },
  { id: "photo-frames", name: "Photo Frames" },
  { id: "logo-design", name: "Logo Design" },
];

interface ProductTitleRowProps {
  items?: ProductTitleItem[];
  direction?: "left" | "right";
  speedDuration?: number;
  /** Kept for backwards compatibility; the marquee now uses one clean white style. */
  variant?: "light" | "dark" | "brand";
  className?: string;
  pauseOnHover?: boolean;
}

/**
 * Infinite product-name marquee: plain white strip, large semibold names in
 * logo black (red on hover), each preceded by the PrintKit colour mark.
 */
export function ProductTitleRow({
  items = DEFAULT_PRODUCT_TITLES,
  direction = "left",
  speedDuration = 30,
  className = "",
  pauseOnHover = true,
}: ProductTitleRowProps) {
  const animationClass =
    direction === "left" ? "animate-marquee" : "animate-marquee-reverse";

  const handleItemClick = (id: string) => {
    window.dispatchEvent(new CustomEvent("show-all-products"));
    setTimeout(() => {
      scrollToProductCard(id);
      window.dispatchEvent(
        new CustomEvent("highlight-product-card", { detail: { productId: id } })
      );
    }, 30);
  };

  return (
    <section
      className={`w-full bg-white overflow-hidden whitespace-nowrap py-2.5 sm:py-12 lg:py-[70px] select-none ${
        pauseOnHover ? "group" : ""
      } ${className}`}
      aria-label="Our products"
    >
      <div
        className={`inline-flex w-max ${animationClass}`}
        style={{ animationDuration: `${speedDuration}s` }}
      >
        {[...items, ...items].map((item, index) => (
          <button
            key={`${item.id}-${index}`}
            type="button"
            onClick={() => handleItemClick(item.id)}
            aria-hidden={index >= items.length}
            tabIndex={index >= items.length ? -1 : 0}
            className="inline-flex items-center gap-1.5 sm:gap-3 px-[5px] sm:px-2.5 text-[20px] sm:text-[24px] lg:text-[27px] font-semibold text-[#0E0F09] hover:text-[#CC0001] transition-colors duration-200 cursor-pointer"
          >
            <img
              src="/icons/colors.svg"
              alt=""
              className="w-[30px] h-[30px] sm:w-[35px] sm:h-[35px] object-contain shrink-0"
              loading="eager"
            />
            {item.name}
          </button>
        ))}
      </div>
    </section>
  );
}

export default ProductTitleRow;
