"use client";

import React from "react";

const TRUST_ITEMS = [
  {
    icon: "/icons/Low%20MOQS.svg",
    title: "Low MOQS",
    description:
      "Order only the quantity you need. No pressure to bulk printing.",
  },
  {
    icon: "/icons/No%20waiting.%20No%20travelling.svg",
    title: "No waiting. No travelling",
    description: "From order to design approval everything online.",
  },
  {
    icon: "/icons/Doorstep%20delivery.svg",
    title: "Doorstep delivery",
    description:
      "Finished prints delivered safely directly to your doorstep.",
  },
];

export function TrustHighlights() {
  return (
    <section
      aria-label="PrintKit Service Guarantees"
      className="w-full bg-[#FFFFFF] py-8 sm:py-12 lg:py-14 px-4 sm:px-6 lg:px-8 font-sans"
    >
      <div className="max-w-6xl mx-auto bg-[#F4F6FA] rounded-2xl px-5 sm:px-10 lg:px-14 py-6 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 lg:gap-10 items-start md:items-center">
          {TRUST_ITEMS.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-4 text-left"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center">
                <img
                  src={item.icon}
                  alt={item.title}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h3 className="text-[15px] sm:text-[16px] font-bold text-[#ED1B23] leading-snug">
                  {item.title}
                </h3>
                <p className="text-[12.5px] sm:text-[13.5px] text-[#334155] leading-relaxed mt-1 font-normal">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TrustHighlights;
