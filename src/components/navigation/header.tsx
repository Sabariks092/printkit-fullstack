"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Search, X, ArrowRight, Package } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { getProductImage } from "@/utils/productImages";
import { DEFAULT_PRODUCTS, DEFAULT_SITE_SETTINGS } from "@/data/defaults";
import { scrollToElementId, scrollToProductCard } from "@/utils/scrollHelper";
import type { ProductItem, SiteSettings } from "@/types/cms";

interface HeaderProps {
  products?: ProductItem[];
  settings?: SiteSettings;
}

export function Header({
  products = DEFAULT_PRODUCTS,
  settings = DEFAULT_SITE_SETTINGS,
}: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  const filteredSearchItems = searchQuery.trim()
    ? products.filter((item) => {
        const query = searchQuery.trim().toLowerCase();
        return (
          item.name.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query)
        );
      })
    : [];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const clickedInsideDesktop = desktopSearchRef.current?.contains(target);
      const clickedInsideMobile = mobileSearchRef.current?.contains(target);

      if (!clickedInsideDesktop && !clickedInsideMobile) {
        setIsSearchOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSelectProductItem = (productId?: string) => {
    setIsSearchOpen(false);
    setSearchQuery("");
    window.dispatchEvent(new CustomEvent("show-all-products"));
    setTimeout(() => {
      if (productId) {
        scrollToProductCard(productId);
        window.dispatchEvent(
          new CustomEvent("highlight-product-card", { detail: { productId } })
        );
      } else {
        scrollToElementId("products");
      }
    }, 30);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (filteredSearchItems.length > 0) {
      handleSelectProductItem(filteredSearchItems[0].id);
    }
  };

  const handleWhatsAppContact = () => {
    const phoneNumber =
      settings.whatsappNumber.replace(/[^0-9]/g, "") || "919361915818";
    const message = `Hi ${settings.businessName || "PrintKit"}! I'd like to know more about your print services.`;
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleBulkOrderEnquiry = () => {
    const phoneNumber =
      settings.whatsappNumber.replace(/[^0-9]/g, "") || "919361915818";
    const message = `Hello ${settings.businessName || "PrintKit"}! 👋\n\nI would like to enquire about a *Bulk Order*.\n\n• *Product(s):* \n• *Estimated Quantity:* \n• *Size / Print Specifications:* \n• *Delivery Location:* \n\nPlease share your best bulk pricing and delivery timeline. Thank you!`;
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FFFFFF] border-b border-[#E5E7EB] shadow-[0_1px_4px_rgba(15,17,23,0.06)] font-sans">
      {/* DESKTOP NAVBAR — Symmetric 3-column layout with dead-center search */}
      <div className="hidden lg:grid lg:grid-cols-[auto_minmax(260px,1fr)_auto] xl:grid-cols-[1fr_minmax(340px,480px)_1fr] items-center gap-4 xl:gap-6 max-w-7xl mx-auto px-6 lg:px-8 h-23">
        {/* Left: Brand Logo */}
        <div className="justify-self-start flex items-center">
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/logo/Printkit%20Final%20Logo_page-0001.jpg"
              alt={`${settings.businessName} Logo`}
              width={300}
              height={105}
              className="h-13 sm:h-15 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Center: Search Bar */}
        <div className="w-full justify-self-center relative" ref={desktopSearchRef}>
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              placeholder="Search products, visiting cards, banners..."
              className="w-full pl-10 pr-10 py-2.5 text-xs font-medium bg-[#F8F9FB] border border-[#E5E7EB] hover:border-[#D1D5DB] focus:bg-[#FFFFFF] focus:border-[#ED1B23] focus:ring-2 focus:ring-[#ED1B23]/15 rounded-full outline-none text-[#0F1117] transition-all placeholder-[#6B7280]"
            />

            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#ED1B23]" />

            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setIsSearchOpen(false);
                }}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#0F1117] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {isSearchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] shadow-2xl overflow-hidden z-50 max-h-96 overflow-y-auto no-scrollbar font-sans">
              <div className="p-2.5 bg-[#F8F9FB] border-b border-[#E5E7EB] flex items-center justify-between text-[11px] font-bold text-[#555555]">
                <span>Search Results ({filteredSearchItems.length})</span>
              </div>

              {filteredSearchItems.length > 0 ? (
                <div className="divide-y divide-[#F3F4F6]">
                  {filteredSearchItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectProductItem(item.id)}
                      className="w-full text-left p-3 hover:bg-[#FFF2F2] transition-colors cursor-pointer flex items-center gap-3 group"
                    >
                      <img
                        src={getProductImage(item.id, item.imageUrl)}
                        alt={item.name}
                        className="w-11 h-11 object-contain shrink-0 rounded-lg p-1 bg-[#FFFFFF] border border-[#E5E7EB] group-hover:scale-105 transition-transform"
                      />

                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-[#0F1117] group-hover:text-[#ED1B23] transition-colors truncate">
                          {item.name}
                        </h4>
                        <p className="text-[11px] text-[#6B7280] truncate mt-0.5 font-medium">
                          {item.category} • Custom sizes, offset &amp; digital print stock
                        </p>
                      </div>

                      <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#ED1B23] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-[#6B7280]">
                  No products matching{" "}
                  <span className="font-bold text-[#0F1117]">
                    &ldquo;{searchQuery}&rdquo;
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Bulk Order & WhatsApp CTAs */}
        <div className="justify-self-end flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleBulkOrderEnquiry}
            className="px-4 py-2.5 rounded-full bg-[#FFF2F2] hover:bg-[#ED1B23] text-[#ED1B23] hover:text-white border border-[#ED1B23]/30 hover:border-[#ED1B23] font-semibold text-[13px] shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Package className="w-4 h-4 shrink-0" />
            <span>Bulk Order</span>
          </button>

          <button
            type="button"
            onClick={handleWhatsAppContact}
            className="relative overflow-hidden group px-4 xl:px-5 py-2.5 rounded-full bg-[#ED1B23] hover:bg-[#C51017] active:bg-[#A30D13] text-white font-semibold text-[13px] xl:text-[14px] shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />
            <FontAwesomeIcon
              icon={faWhatsapp}
              className="text-lg xl:text-xl text-white shrink-0"
            />
            <span className="tracking-wide">{settings.phone}</span>
          </button>
        </div>
      </div>

      {/* MOBILE NAVBAR */}
      <div className="flex lg:hidden flex-col px-3 sm:px-4 py-2.5 sm:py-3 gap-2.5 sm:gap-3">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <Link href="/" className="flex items-center shrink-0 min-w-0">
            <img
              src="/logo/Printkit%20Final%20Logo_page-0001.jpg"
              alt={`${settings.businessName} Logo`}
              width={150}
              height={42}
              className="h-7 sm:h-9 w-auto max-w-[130px] sm:max-w-none object-contain"
            />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleBulkOrderEnquiry}
              className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-[#FFF2F2] hover:bg-[#ED1B23] text-[#ED1B23] hover:text-white border border-[#ED1B23]/30 font-semibold text-[11px] sm:text-xs shadow-xs flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer shrink-0 whitespace-nowrap transition-colors"
            >
              <Package className="w-3.5 h-3.5 shrink-0" />
              <span>Bulk</span>
            </button>

            <button
              type="button"
              onClick={handleWhatsAppContact}
              className="relative overflow-hidden group px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#ED1B23] hover:bg-[#C51017] text-white font-semibold text-[11px] sm:text-xs shadow-xs flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <FontAwesomeIcon
                icon={faWhatsapp}
                className="text-sm sm:text-base text-white shrink-0"
              />
              <span>
                Enquire<span className="hidden sm:inline"> Now</span>
              </span>
            </button>
          </div>
        </div>

        {/* MOBILE SEARCH */}
        <div className="relative w-full" ref={mobileSearchRef}>
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              placeholder="Search products..."
              className="w-full pl-9 pr-9 py-2 text-xs font-medium bg-[#F8F9FB] border border-[#E5E7EB] focus:bg-[#FFFFFF] focus:border-[#ED1B23] rounded-full focus:outline-none focus:ring-2 focus:ring-[#ED1B23]/15 text-[#0F1117] placeholder-[#6B7280]"
            />

            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#ED1B23]" />

            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setIsSearchOpen(false);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#0F1117] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {isSearchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] shadow-xl overflow-hidden z-50 max-h-72 overflow-y-auto font-sans">
              {filteredSearchItems.length > 0 ? (
                filteredSearchItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectProductItem(item.id)}
                    className="w-full text-left p-2.5 hover:bg-[#FFF2F2] border-b border-[#F3F4F6] flex items-center gap-2.5 cursor-pointer"
                  >
                    <img
                      src={getProductImage(item.id, item.imageUrl)}
                      alt={item.name}
                      className="w-8 h-8 object-contain shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#0F1117] truncate">
                        {item.name}
                      </div>
                      <div className="text-[10px] text-[#6B7280] font-medium truncate">
                        {item.category}
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                  </button>
                ))
              ) : (
                <div className="p-5 text-center text-xs text-[#6B7280]">
                  No products matching{" "}
                  <span className="font-bold text-[#0F1117]">
                    &ldquo;{searchQuery}&rdquo;
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
