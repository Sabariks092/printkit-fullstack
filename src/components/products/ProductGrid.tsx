"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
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

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const mobileFilterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFilterOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (!mobileFilterRef.current?.contains(e.target as Node)) setIsFilterOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFilterOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isFilterOpen]);

  const filterOptions = [
    ...categories.map((cat) => ({ id: cat.id, name: cat.name })),
  ];

  const isOptionSelected = (id: string) =>
    selectedCategory === id ||
    categories.some((c) => c.id === id && c.name === selectedCategory);

  // Clicking the active category again clears the filter and shows every product.
  const toggleCategory = (id: string) =>
    setSelectedCategory(isOptionSelected(id) ? "all" : id);

  const activeFilterName =
    filterOptions.find((opt) => isOptionSelected(opt.id))?.name ?? "All Products";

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
      className="w-full bg-white pt-5 pb-10 sm:pt-7 sm:pb-14 lg:pt-14 lg:pb-20 font-sans border-b border-[#E5E7EB]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 lg:space-y-10">
        {/* Section Header */}
        <div className="text-center flex flex-col items-center gap-1.5">
      
          <h2 className="text-[20px] sm:text-[24px] lg:text-[28px] font-semibold text-[#3A3B35] tracking-tight leading-tight">
            Our Print Catalogue
          </h2>
        </div>

        {/* Category Filter — desktop/tablet: centered pill tabs */}
        <div
          role="tablist"
          aria-label="Filter products by category"
          className="hidden md:flex flex-wrap justify-center gap-3 lg:gap-5"
        >
          {filterOptions.map((opt) => {
            const isSelected = isOptionSelected(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => toggleCategory(opt.id)}
                className={`px-[22px] py-[9px] rounded-[22px] text-[15px] font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? "bg-[#CC0001] text-white shadow-sm"
                    : "bg-[#F7F6FA] text-[#555555] hover:bg-[#E0E0E0] hover:text-[#0E0F09]"
                }`}
              >
                {opt.name}
              </button>
            );
          })}
        </div>

        {/* Category Filter — mobile: filter icon button + dropdown panel */}
        <div className="md:hidden relative" ref={mobileFilterRef}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-[#555555] min-w-0 truncate">
              Showing:{" "}
              <span className="font-semibold text-[#0E0F09]">{activeFilterName}</span>
            </p>
            <button
              type="button"
              onClick={() => setIsFilterOpen((o) => !o)}
              aria-expanded={isFilterOpen}
              aria-controls="mobile-category-filter"
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-[18px] text-xs font-semibold transition-colors cursor-pointer ${
                isFilterOpen || selectedCategory !== "all"
                  ? "bg-[#CC0001] text-white"
                  : "bg-[#F7F6FA] text-[#0E0F09] hover:bg-[#E0E0E0]"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filter
            </button>
          </div>

          {isFilterOpen && (
            <div
              id="mobile-category-filter"
              className="absolute right-0 left-0 top-full mt-2 z-30 bg-white rounded-2xl border border-[#E5E7EB] shadow-xl p-3"
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F3F4F6]">
                <span className="text-xs font-semibold text-[#0E0F09]">Categories</span>
                <button
                  type="button"
                  onClick={() => setIsFilterOpen(false)}
                  aria-label="Close filter"
                  className="p-1 text-[#555555] hover:text-[#0E0F09] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {filterOptions.map((opt) => {
                  const isSelected = isOptionSelected(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        toggleCategory(opt.id);
                        setIsFilterOpen(false);
                      }}
                      className={`px-4 py-[7px] rounded-[18px] text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#CC0001] text-white"
                          : "bg-[#F7F6FA] text-[#555555] hover:bg-[#E0E0E0]"
                      }`}
                    >
                      {opt.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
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
            <div className="w-12 h-12 rounded-full bg-[#FFF2F2] text-[#CC0001] flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#0E0F09]">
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
              className="px-4 py-2 bg-[#0E0F09] text-white text-xs font-bold rounded-xl hover:bg-[#CC0001] transition-colors cursor-pointer"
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
