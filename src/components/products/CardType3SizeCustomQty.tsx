"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { Product } from "../../data/products";
import {
  calculateProductPrice,
  getDefaultSelections,
  type ProductSelections,
} from "../../utils/pricing";
import { shortDescription } from "../../utils/text";
import { getProductImage } from "../../utils/productImages";
import { openWhatsAppOrder } from "../../utils/whatsapp";

type HighlightWindow = Window & { __targetHighlightProductId?: string | null };

interface CardType3Props {
  product: Product;
  whatsappNumber?: string;
  onSelectProduct?: (product: Product, selections: ProductSelections, price: number | null) => void;
}

export function CardType3SizeCustomQty({ product, whatsappNumber, onSelectProduct }: CardType3Props) {
  const [selections, setSelections] = useState<ProductSelections>(() => getDefaultSelections(product));
  const [customQty, setCustomQty] = useState<number>(1);
  const [isGlittering, setIsGlittering] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const currentSelections: ProductSelections = { ...selections, quantity: customQty.toString() };
  const priceResult = calculateProductPrice(product, currentSelections);

  useEffect(() => {
    const triggerHighlight = () => {
      setIsGlittering(true);
      if (cardRef.current) {
        const rect = cardRef.current.getBoundingClientRect();
        const offsetTop = rect.top + window.pageYOffset - 110;
        window.scrollTo({
          top: Math.max(0, offsetTop),
          behavior: "smooth",
        });
      }
      setTimeout(() => setIsGlittering(false), 1400);
    };

    const highlightWindow = window as HighlightWindow;
    if (highlightWindow.__targetHighlightProductId === product.id) {
      highlightWindow.__targetHighlightProductId = null;
      setTimeout(triggerHighlight, 50);
    }

    const handleHighlight = (e: Event) => {
      const customEvt = e as CustomEvent<{ productId: string }>;
      if (customEvt.detail?.productId === product.id) {
        triggerHighlight();
      }
    };
    window.addEventListener("highlight-product-card", handleHighlight);
    return () => window.removeEventListener("highlight-product-card", handleHighlight);
  }, [product.id]);

  const handleOptionChange = (key: string, value: string) => {
    setSelections((prev) => ({ ...prev, [key]: value }));
  };

  const handleQuantityChange = (newVal: number) => {
    const validVal = Math.max(1, Math.min(999, newVal || 1));
    setCustomQty(validVal);
  };

  const triggerGlitterAndOrder = () => {
    setIsGlittering(true);
    setTimeout(() => setIsGlittering(false), 1400);
    onSelectProduct?.(product, currentSelections, priceResult.price);
    openWhatsAppOrder(product.name, product.category, currentSelections, priceResult.formattedPrice, whatsappNumber);
  };

  const nonQtyAttrs = product.attributes.filter((attr) => attr.key !== "quantity");

  return (
    <div
      id={`product-card-${product.id}`}
      ref={cardRef}
      className={`group relative flex flex-col bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_32px_rgba(15,23,42,0.09)] hover:border-[#CC0001]/40 transition-all duration-300 overflow-hidden font-sans ${
        isGlittering ? "animate-card-glitter" : ""
      }`}
    >
      {/* Image Stage */}
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#F4F6FA] border-b border-[#E2E8F0]/70 shrink-0 flex items-center justify-center">
        <img
          src={getProductImage(product.id, product.imageUrl)}
          alt={product.name}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-xs border border-[#E2E8F0] text-[10px] font-semibold tracking-wide text-[#475569] shadow-2xs">
          {product.category}
        </span>
        {isGlittering && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-[shimmer_1.2s_infinite] pointer-events-none z-20" />
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 gap-3.5 sm:gap-4">
        {/* Title & Subtitle */}
        <div className="space-y-1">
          <h3 className="text-[17px] font-semibold text-[#3A3B35] leading-snug tracking-tight group-hover:text-[#CC0001] transition-colors">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-[12px] text-[#64748B] leading-relaxed line-clamp-1">
              {shortDescription(product.description)}
            </p>
          )}
        </div>

        {/* Option Selectors */}
        {nonQtyAttrs.length > 0 && (
          <div className="grid grid-cols-2 gap-2.5">
            {nonQtyAttrs.map((attr, idx) => {
              const isFullWidth =
                nonQtyAttrs.length % 2 === 1 && idx === nonQtyAttrs.length - 1;
              return (
                <div
                  key={attr.key}
                  className={`space-y-1 ${isFullWidth ? "col-span-2" : ""}`}
                >
                  <label className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider block truncate">
                    {attr.name}
                  </label>

                  <div className="relative">
                    <select
                      value={selections[attr.key] || ""}
                      onChange={(e) => handleOptionChange(attr.key, e.target.value)}
                      className="w-full appearance-none pl-3 pr-8 py-2 text-[13px] font-medium text-[#0E0F09] bg-[#F8F9FB] hover:bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-xl focus:bg-white focus:border-[#CC0001] focus:ring-2 focus:ring-[#CC0001]/15 outline-none transition-all cursor-pointer truncate"
                    >
                      {attr.options?.map((option) => (
                        <option
                          key={option}
                          value={option}
                          className="font-normal text-[13px]"
                        >
                          {option}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quantity Stepper */}
        <div className="p-3 bg-[#F8F9FB] border border-[#E2E8F0] rounded-xl flex items-center justify-between gap-3">
          <div className="min-w-0">
            <label className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider block">
              Quantity
            </label>
            <span className="text-[11px] text-[#64748B]">Exact count</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleQuantityChange(customQty - 1)}
              disabled={customQty <= 1}
              aria-label="Decrease quantity"
              className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0E0F09] hover:bg-[#CC0001] hover:text-white hover:border-[#CC0001] transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <input
              type="number"
              min="1"
              max="999"
              value={customQty}
              onChange={(e) => handleQuantityChange(parseInt(e.target.value, 10) || 1)}
              className="w-16 h-8 text-center text-[13px] font-bold bg-white border border-[#E2E8F0] rounded-lg focus:border-[#CC0001] focus:ring-2 focus:ring-[#CC0001]/15 outline-none text-[#0E0F09] tabular-nums"
            />

            <button
              type="button"
              onClick={() => handleQuantityChange(customQty + 1)}
              aria-label="Increase quantity"
              className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0E0F09] hover:bg-[#CC0001] hover:text-white hover:border-[#CC0001] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Unified Price + Order Footer */}
        <div className="mt-auto pt-3.5 border-t border-[#E2E8F0]/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider">
                Starts From
              </span>
              {priceResult.unitRate && (
                <span className="text-[10px] font-bold text-[#CC0001] bg-[#FFF2F2] px-1.5 py-0.5 rounded-md">
                  ₹{priceResult.unitRate}/unit
                </span>
              )}
            </div>
            <div
              key={priceResult.formattedPrice}
              className="text-[24px] sm:text-[30px] lg:text-[32px] font-bold text-[#0E0F09] tracking-tight leading-none mt-0.5 tabular-nums animate-price-pop"
            >
              {priceResult.formattedPrice}
            </div>
          </div>

          <button
            type="button"
            onClick={triggerGlitterAndOrder}
            className="px-5 sm:px-6 py-3 rounded-full bg-[#CC0001] hover:bg-[#A80001] active:bg-[#8A0001] active:scale-[0.98] text-white font-medium text-[14px] shadow-sm shadow-[#CC0001]/20 hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <FontAwesomeIcon icon={faWhatsapp} className="text-xl shrink-0" />
            <span>Order Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default CardType3SizeCustomQty;
