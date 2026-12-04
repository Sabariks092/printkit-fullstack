"use client";

import React, { useState, useRef, useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { Product } from "../../data/products";
import { shortDescription } from "../../utils/text";
import { getProductImage } from "../../utils/productImages";
import { openWhatsAppOrder } from "../../utils/whatsapp";

type HighlightWindow = Window & { __targetHighlightProductId?: string | null };

interface CardType6Props {
  product: Product;
  whatsappNumber?: string;
  onContactProduct?: (product: Product) => void;
}

export function CardType6ContactQuote({ product, whatsappNumber, onContactProduct }: CardType6Props) {
  const [isGlittering, setIsGlittering] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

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

  const triggerGlitterAndOrder = () => {
    setIsGlittering(true);
    setTimeout(() => setIsGlittering(false), 1400);
    onContactProduct?.(product);
    openWhatsAppOrder(product.name, product.category, {}, "Custom Quote", whatsappNumber);
  };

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

        {/* Highlights Box */}
        <div className="p-3.5 bg-[#F8F9FB] border border-[#E2E8F0] rounded-xl space-y-2">
          <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
            Tailored Specification
          </div>
          {product.contactMessage ? (
            <p className="text-xs text-[#334155] font-medium leading-relaxed">
              {product.contactMessage}
            </p>
          ) : (
            <ul className="text-xs text-[#334155] space-y-1.5 font-medium">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#CC0001] shrink-0" />
                <span>Custom sizes &amp; premium stocks</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#CC0001] shrink-0" />
                <span>Volume &amp; corporate pricing</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#CC0001] shrink-0" />
                <span>Fast 24-hour digital proof</span>
              </li>
            </ul>
          )}
        </div>

        {/* Unified Price + Quote Footer */}
        <div className="mt-auto pt-3.5 border-t border-[#E2E8F0]/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider block">
              Pricing
            </span>
            <span className="inline-block mt-0.5 text-[18px] font-bold text-[#CC0001] tracking-tight leading-none">
              Custom Quote
            </span>
          </div>

          <button
            type="button"
            onClick={triggerGlitterAndOrder}
            className="px-5 sm:px-6 py-3 rounded-full bg-[#CC0001] hover:bg-[#A80001] active:bg-[#8A0001] active:scale-[0.98] text-white font-medium text-[14px] shadow-sm shadow-[#CC0001]/20 hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <FontAwesomeIcon icon={faWhatsapp} className="text-xl shrink-0" />
            <span>Get Quote</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default CardType6ContactQuote;
