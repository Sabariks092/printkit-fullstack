"use client";

import React from "react";
import Link from "next/link";
import { Phone, Mail } from "lucide-react";
import { DEFAULT_SITE_SETTINGS } from "@/data/defaults";
import { scrollToElementId } from "@/utils/scrollHelper";
import type { SiteSettings } from "@/types/cms";

interface FooterProps {
  settings?: SiteSettings;
}

const SERVICE_LINKS = [
  { label: "Marketing & Promotion", categoryId: "marketing-promotion" },
  { label: "Large Format", categoryId: "large-print" },
  { label: "Brand Identity", categoryId: "brand-identity" },
  { label: "Invitation & Gift", categoryId: "invitation-photo-frame" },
  { label: "Designing Services", categoryId: "designing-services" },
];

export function Footer({ settings = DEFAULT_SITE_SETTINGS }: FooterProps) {
  const cleanWhatsapp =
    settings.whatsappNumber.replace(/[^0-9]/g, "") || "919361915818";

  const whatsappUrl = (topic?: string) => {
    const text = topic
      ? `Hi ${settings.businessName || "PrintKit"}! I need assistance with ${topic}.`
      : `Hi ${settings.businessName || "PrintKit"}! I'd like to know more about your print services.`;
    return `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(text)}`;
  };

  const handleServiceClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    categoryId: string
  ) => {
    if (typeof window !== "undefined" && window.location.pathname === "/") {
      e.preventDefault();
      window.dispatchEvent(
        new CustomEvent("select-product-category", { detail: { categoryId } })
      );
      scrollToElementId("products");
    }
  };

  const handleAboutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (typeof window !== "undefined" && window.location.pathname === "/") {
      e.preventDefault();
      scrollToElementId("reviews");
    }
  };

  return (
    <footer className="w-full bg-[#FFFFFF] border-t border-[#E5E7EB] pt-10 text-[#333333] font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main 3-Column Footer Grid (Brand + Contact, Services, Support) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr] gap-7 sm:gap-10 pb-7 sm:pb-10 border-b border-[#E5E7EB] text-center sm:text-left">
          {/* Col 1: Brand, Tagline & Direct Contacts */}
          <div className="sm:col-span-2 lg:col-span-1 flex flex-col items-center sm:items-start">
            <Link href="/" className="block mb-3.5">
              <img
                src="/logo/Printkit%20Final%20Logo_page-0001.jpg"
                alt={settings.businessName || "PrintKit"}
                width={210}
                height={58}
                className="h-[46px] sm:h-[54px] w-auto object-contain block mx-auto sm:mx-0"
              />
            </Link>

            <p className="text-[13px] sm:text-[14px] leading-[1.7] text-[#555555] mb-4 max-w-[460px]">
              Your Trusted Partner — Quality in Every Print,
              <br className="hidden sm:inline" /> Creativity in Every Design.
            </p>

            <div className="flex flex-col sm:flex-row lg:flex-col items-center sm:items-start gap-2 sm:gap-5 lg:gap-2">
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#ED1B23] hover:text-[#C51017] transition-colors"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>{settings.phone || "+91 93619 15818"}</span>
              </a>

              <a
                href={`mailto:${settings.email || "printkit.in@gmail.com"}`}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#ED1B23] hover:text-[#C51017] transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{settings.email || "printkit.in@gmail.com"}</span>
              </a>
            </div>
          </div>

          {/* Col 2: Services */}
          <div>
            <h4 className="text-[16px] sm:text-[20px] font-semibold text-[#0F1117] mb-3 sm:mb-3.5">
              Services
            </h4>
            <ul className="flex flex-col gap-2 sm:gap-2.5">
              {SERVICE_LINKS.map((item) => (
                <li key={item.categoryId}>
                  <Link
                    href="/#products"
                    onClick={(e) => handleServiceClick(e, item.categoryId)}
                    className="text-[13px] sm:text-[14px] text-[#333333] hover:text-[#ED1B23] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Support */}
          <div>
            <h4 className="text-[16px] sm:text-[20px] font-semibold text-[#0F1117] mb-3 sm:mb-3.5">
              Support
            </h4>
            <ul className="flex flex-col gap-2 sm:gap-2.5">
              <li>
                <Link
                  href="/#reviews"
                  onClick={handleAboutClick}
                  className="text-[13px] sm:text-[14px] text-[#333333] hover:text-[#ED1B23] transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <a
                  href={whatsappUrl("Customer Support")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] sm:text-[14px] text-[#333333] hover:text-[#ED1B23] transition-colors"
                >
                  Customer Support
                </a>
              </li>
              <li>
                <Link
                  href="/terms-and-conditions"
                  className="text-[13px] sm:text-[14px] text-[#333333] hover:text-[#ED1B23] transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Centered Copyright Bar */}
        <div className="py-4 text-center text-[12px] sm:text-[14px] text-[#6B7280]">
          <p>
            © {new Date().getFullYear()} {settings.businessName || "PrintKit"}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
