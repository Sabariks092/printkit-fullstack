"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
} from "@/data/defaults";
import type { CategoryItem, ProductItem, SiteSettings } from "@/types/cms";
import { ProductCard, getProductCardType } from "./ProductCard";
import { SlidersHorizontal, X } from "lucide-react";

interface ProductGridProps {
  products?: ProductItem[];
  categories?: CategoryItem[];
  settings?: SiteSettings;
}

export function ProductGrid({
  products = DEFAULT_PRODUCTS,
  categories = DEFAULT_CATEGORIES,
  settings = DEFAULT_SITE_SETTINGS,
}: ProductGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    const handleShowAll = () => {
      setSelectedCategory("all");
      setSearchQuery("");
    };

    const handleSelectCategory = (e: Event) => {
      const customEvt = e as CustomEvent<{ categoryId?: string }>;
      if (customEvt.detail?.categoryId) {
        setSelectedCategory(customEvt.detail.categoryId);
        setSearchQuery("");
      }
    };

    window.addEventListener("show-all-products", handleShowAll);
    window.addEventListener("select-product-category", handleSelectCategory);
    return () => {
      window.removeEventListener("show-all-products", handleShowAll);
      window.removeEventListener("select-product-category", handleSelectCategory);
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const list = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" ||
        product.category
          .toLowerCase()
          .replace(/ & /g, "-")
          .replace(/\s+/g, "-") === selectedCategory ||
        product.category === selectedCategory;

      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    });

    return list.sort((a, b) => {
      const aIsContact = a.type === "contact" || getProductCardType(a) === 6;
      const bIsContact = b.type === "contact" || getProductCardType(b) === 6;
      if (aIsContact && !bIsContact) return 1;
      if (!aIsContact && bIsContact) return -1;
      return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <section
      id="products"
      className="w-full bg-white pt-10 pb-10 sm:pt-14 sm:pb-14 lg:pt-20 lg:pb-20 font-sans border-b border-[#E5E7EB]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 lg:space-y-10">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 sm:gap-6 border-b border-[#E5E7EB] pb-5 sm:pb-6">
          <div className="space-y-1.5 sm:space-y-2 text-center flex flex-col items-center w-full md:w-auto">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-[#ED1B23]">
            Our Print Catalogue
            </span>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F1117] tracking-tight leading-tight">
              Product Specifications &amp; Pricing
            </h2>
          </div>
        </div>

        {/* Category Tabs — Re-click active filter to unselect & show all */}
        <div className="flex md:flex-wrap md:justify-center items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scroll-smooth">
          {categories.map((cat) => {
            const isSelected =
              selectedCategory === cat.id || selectedCategory === cat.name;

            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isSelected}
                title={isSelected ? "Click again to clear filter" : `Filter by ${cat.name}`}
                onClick={() =>
                  setSelectedCategory((prev) =>
                    prev === cat.id || prev === cat.name ? "all" : cat.id
                  )
                }
                className={`px-3.5 sm:px-4 py-2 text-xs font-medium rounded-xl border transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-[#ED1B23] text-white border-[#ED1B23] shadow-sm"
                    : "bg-white text-[#0F1117] border-[#ED1B23]/70 hover:border-[#ED1B23] hover:bg-[#FFF2F2]/50"
                }`}
              >
                <span>{cat.name}</span>
                {isSelected && <X className="w-3.5 h-3.5 shrink-0 opacity-90" />}
              </button>
            );
          })}
        </div>

        {/* Product Cards Responsive Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 items-stretch">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={settings.whatsappNumber}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center bg-white rounded-3xl border border-[#E5E7EB] space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#FFF2F2] text-[#ED1B23] flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#0F1117]">
              No Products Match Your Filter
            </h3>
            <p className="text-xs text-[#555555]">
              Try searching with a different product name or select &ldquo;All
              Products&rdquo;.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="px-4 py-2 bg-[#0F1117] text-white text-xs font-bold rounded-xl hover:bg-[#ED1B23] transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default ProductGrid;
