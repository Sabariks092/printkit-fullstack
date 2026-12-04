"use client";
import React, { useState } from "react";
import {
  Heart,
  ShoppingCart,
  Star,
  Plus,
  Minus,
  ArrowRight,
  Eye,
  Truck,
  ShieldCheck,
  Sparkles,
  Check,
  Palette,
  Package,
} from "lucide-react";

const product = {
  name: "Business Cards",
  subtitle: "Premium Business Cards",
  description:
    "Fully customizable corporate grade business cards with premium finishes.",
  image:
    "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=900&q=85",
  price: 750,
  originalPrice: 1200,
  discount: 38,
  rating: 4.8,
  reviews: 320,
  quantity: 500,
  category: "Business Essentials",
  stock: true,
  finish: "Glossy",
  paper: "300 GSM",
};

const Price = ({ dark = false, compact = false }) => (
  <div className={`flex items-center gap-2 ${compact ? "" : "mt-2"}`}>
    <span
      className={`font-black ${
        compact ? "text-lg" : "text-2xl"
      } ${dark ? "text-white" : "text-slate-950"}`}
    >
      ₹750
    </span>

    <span
      className={`text-xs line-through ${
        dark ? "text-white/45" : "text-slate-400"
      }`}
    >
      ₹1,200
    </span>

    <span className="text-[10px] font-bold text-[#CC0001]">38% OFF</span>
  </div>
);

const Rating = ({ dark = false }) => (
  <div
    className={`flex items-center gap-1.5 text-xs ${
      dark ? "text-white/75" : "text-slate-600"
    }`}
  >
    <Star size={13} fill="currentColor" className="text-amber-500" />
    <span className="font-bold">4.8</span>
    <span className={dark ? "text-white/40" : "text-slate-400"}>
      ({product.reviews})
    </span>
  </div>
);

const HeartButton = ({ dark = false }) => (
  <button
    type="button"
    className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
      dark
        ? "border-white/20 text-white hover:bg-white/10"
        : "border-slate-200 text-slate-700 hover:bg-slate-50"
    }`}
  >
    <Heart size={17} />
  </button>
);

const CartButton = ({ children = "Add to Cart", dark = false }) => (
  <button
    type="button"
    className={`flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold transition ${
      dark
        ? "bg-white text-slate-950 hover:bg-slate-100"
        : "bg-[#CC0001] text-white hover:bg-[#A80001]"
    }`}
  >
    <ShoppingCart size={15} />
    {children}
  </button>
);

const ProductImage = ({ className = "" }) => (
  <div
    className={`relative overflow-hidden rounded-xl bg-slate-100 ${className}`}
  >
    <img
      src={product.image}
      alt="Business cards"
      className="h-full w-full object-cover"
    />
  </div>
);

const Features = ({ dark = false }) => (
  <div
    className={`grid grid-cols-3 gap-2 border-y py-3 text-[10px] ${
      dark ? "border-white/10 text-white/65" : "border-slate-100 text-slate-500"
    }`}
  >
    <div className="flex items-center gap-1.5">
      <Package size={13} />
      300 GSM
    </div>
    <div className="flex items-center gap-1.5">
      <Palette size={13} />
      {product.finish}
    </div>
    <div className="flex items-center gap-1.5">
      <Sparkles size={13} />
      Full Color
    </div>
  </div>
);

const Quantity = () => (
  <div className="flex h-10 items-center overflow-hidden rounded-xl border border-slate-200">
    <button type="button" className="h-full w-9">
      <Minus size={13} className="mx-auto" />
    </button>
    <span className="min-w-12 text-center text-xs font-semibold">500</span>
    <button type="button" className="h-full w-9">
      <Plus size={13} className="mx-auto" />
    </button>
  </div>
);

const CardShell = ({
  number,
  children,
  className = "",
}: {
  number: string | number;
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={`group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${className}`}
  >
    <div className="absolute left-3 top-3 z-20 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950 text-[10px] font-bold text-white">
      {number}
    </div>

    {children}
  </div>
);

export default function ProductCardShowcase() {
  const [selected, setSelected] = useState<string | number | null>(null);

  const handleSelect = (id: string | number) => {
    setSelected(selected === id ? null : id);
  };

  return (
    <section className="w-full bg-slate-50 p-5 md:p-8">
      {/* Showcase Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.25em] text-[#CC0001]">
            UI / UX Exploration
          </p>

          <h2 className="text-3xl font-black tracking-tight text-slate-950">
            24 Product Card Styles
          </h2>

          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Premium horizontal product-card concepts for the Business Cards
            product listing experience.
          </p>
        </div>

        <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-500">
          24 Concepts · 3 Column Grid
        </div>
      </div>

      {/* 3 Column Showcase */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* =====================================================
            01 — SPLIT IMAGE / DETAILS
        ===================================================== */}
        <CardShell number="01">
          <div className="grid grid-cols-2 min-h-[260px]">
            <ProductImage className="m-3" />

            <div className="flex flex-col justify-between p-5 pl-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {product.category}
                </p>
                <h3 className="mt-2 text-lg font-black">{product.name}</h3>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {product.description}
                </p>
                <Rating />
                <Price />
              </div>

              <CartButton />
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            02 — FLOATING PRICE
        ===================================================== */}
        <CardShell number="02">
          <div className="relative">
            <ProductImage className="m-3 h-48" />

            <div className="absolute right-5 top-5">
              <HeartButton />
            </div>

            <div className="absolute bottom-5 left-5 rounded-xl bg-white px-4 py-3 shadow-xl">
              <span className="block text-[9px] font-bold uppercase text-slate-400">
                Starting From
              </span>
              <span className="text-xl font-black">₹750</span>
            </div>
          </div>

          <div className="p-5 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="font-black">{product.name}</h3>
              <span className="rounded-full bg-red-50 px-2 py-1 text-[9px] font-bold text-[#CC0001]">
                BEST SELLER
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Premium quality · 300 GSM · Full color
            </p>

            <div className="mt-4 flex gap-2">
              <CartButton />
              <button className="flex h-10 flex-1 items-center justify-center rounded-xl border text-xs font-bold">
                Buy Now
              </button>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            03 — COMPACT LISTING
        ===================================================== */}
        <CardShell number="03">
          <div className="flex min-h-[260px] gap-4 p-4">
            <ProductImage className="h-28 w-32 shrink-0" />

            <div className="min-w-0 flex-1">
              <div className="flex justify-between">
                <h3 className="font-bold">{product.name}</h3>
                <Heart size={17} />
              </div>

              <Rating />
              <Price compact />

              <div className="mt-5 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-green-600">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  In Stock
                </div>

                <Quantity />
              </div>

              <button className="mt-3 flex h-10 w-full items-center justify-center rounded-xl bg-[#CC0001] text-xs font-bold text-white">
                <ShoppingCart size={14} className="mr-2" />
                Add
              </button>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            04 — EDITORIAL
        ===================================================== */}
        <CardShell number="04">
          <div className="grid min-h-[260px] grid-cols-[0.9fr_1.1fr]">
            <div className="flex flex-col justify-between p-6">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-400">
                  Business Essentials
                </p>

                <h3 className="mt-4 text-2xl font-black leading-tight">
                  Premium.
                  <br />
                  Professional.
                  <br />
                  Memorable.
                </h3>

                <Price />
              </div>

              <button className="flex items-center gap-2 text-xs font-bold">
                Explore Product
                <ArrowRight size={15} />
              </button>
            </div>

            <ProductImage className="m-4 ml-0" />
          </div>
        </CardShell>

        {/* =====================================================
            05 — DISCOUNT FIRST
        ===================================================== */}
        <CardShell number="05">
          <div className="relative p-4">
            <div className="absolute left-6 top-6 z-10 rounded-lg bg-[#CC0001] px-3 py-1 text-[10px] font-black text-white">
              -38%
            </div>

            <ProductImage className="h-40" />

            <div className="mt-4 flex items-start justify-between">
              <div>
                <p className="text-[10px] text-slate-400">Business Essentials</p>
                <h3 className="font-black">{product.name}</h3>
                <Rating />
                <Price />
              </div>

              <HeartButton />
            </div>

            <div className="mt-4 flex gap-2">
              <span className="rounded-md bg-slate-100 px-2 py-1 text-[9px]">
                High Quality
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-1 text-[9px]">
                Premium Finish
              </span>
            </div>

            <div className="mt-4">
              <CartButton />
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            06 — DARK LUXURY
        ===================================================== */}
        <CardShell number="06" className="border-slate-800 bg-slate-950">
          <div className="grid min-h-[260px] grid-cols-[1fr_1fr]">
            <ProductImage className="m-3" />

            <div className="flex flex-col justify-between p-5 pl-2 text-white">
              <div>
                <div className="flex justify-between">
                  <h3 className="font-bold">{product.name}</h3>
                  <Heart size={16} />
                </div>

                <p className="mt-2 text-xs text-white/55">
                  Corporate grade cards with premium finishes.
                </p>

                <div className="mt-4">
                  <Features dark />
                </div>

                <Price dark />
              </div>

              <CartButton dark />
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            07 — ULTRA COMPACT
        ===================================================== */}
        <CardShell number="07">
          <div className="flex min-h-[260px] flex-col justify-between p-4">
            <div className="flex gap-4">
              <ProductImage className="h-24 w-28 shrink-0" />

              <div className="min-w-0 flex-1">
                <div className="flex justify-between">
                  <h3 className="font-black">{product.name}</h3>
                  <span className="text-lg font-black text-[#CC0001]">₹750</span>
                </div>

                <p className="mt-1 text-[10px] text-slate-500">
                  300 GSM · Matt Finish · Full Color
                </p>

                <div className="mt-3 flex items-center gap-2">
                  <Rating />
                  <span className="text-[10px] font-bold text-green-600">
                    ● In Stock
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Fast Delivery</span>
                <span>Free Design Check</span>
                <span>Secure Payment</span>
              </div>

              <button className="mt-4 h-10 w-full rounded-lg border text-xs font-bold">
                Quick Add
              </button>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            08 — IMAGE HEAVY EDITORIAL
        ===================================================== */}
        <CardShell number="08">
          <div className="grid min-h-[260px] grid-cols-2">
            <div className="flex flex-col justify-center p-6">
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                Business Essentials
              </p>

              <h3 className="mt-3 font-serif text-2xl font-bold leading-tight">
                Quality Cards,
                <br />
                Lasting Impression.
              </h3>

              <button className="mt-6 flex items-center gap-2 text-xs font-bold underline">
                Shop Now
                <ArrowRight size={14} />
              </button>
            </div>

            <ProductImage />
          </div>
        </CardShell>

        {/* =====================================================
            09 — GLASS
        ===================================================== */}
        <CardShell number="09" className="bg-slate-800">
          <div className="relative min-h-[260px] p-3">
            <ProductImage className="absolute inset-0 h-full w-full rounded-none opacity-70" />

            <div className="relative flex h-full flex-col justify-between rounded-xl border border-white/30 bg-white/10 p-5 text-white backdrop-blur-md">
              <div className="flex justify-between">
                <div>
                  <p className="text-[9px] uppercase tracking-widest text-white/60">
                    Premium Collection
                  </p>
                  <h3 className="mt-2 text-xl font-black">
                    {product.name}
                  </h3>
                </div>
                <Heart size={18} />
              </div>

              <div>
                <Rating dark />
                <Price dark />

                <div className="mt-4 flex justify-between border-t border-white/20 pt-3 text-[9px] text-white/60">
                  <span>Premium Paper</span>
                  <span>Matt Finish</span>
                  <span>Vibrant Print</span>
                </div>
              </div>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            10 — BOLD COMMERCIAL
        ===================================================== */}
        <CardShell number="10">
          <div className="grid min-h-[260px] grid-cols-[1.25fr_0.75fr]">
            <div className="bg-[#CC0001] p-6 text-white">
              <span className="rounded bg-white/15 px-2 py-1 text-[9px] font-bold">
                BEST SELLER
              </span>

              <h3 className="mt-5 text-2xl font-black uppercase leading-tight">
                Premium
                <br />
                Business
                <br />
                Cards
              </h3>

              <p className="mt-4 text-[10px] leading-5 text-white/70">
                High Quality · Premium Finish
                <br />
                Fast Delivery · Free Design Check
              </p>
            </div>

            <div className="flex flex-col justify-between p-5">
              <span className="self-end rounded-full bg-amber-400 px-3 py-1 text-[9px] font-black">
                38% OFF
              </span>

              <div>
                <Price />
                <button className="mt-4 h-10 w-full rounded-lg bg-slate-950 text-xs font-bold text-white">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            11 — CONFIGURATOR
        ===================================================== */}
        <CardShell number="11">
          <div className="grid min-h-[260px] grid-cols-[0.75fr_1.25fr]">
            <ProductImage className="m-3" />

            <div className="p-5 pl-1">
              <div className="flex justify-between">
                <div>
                  <h3 className="font-black">{product.name}</h3>
                  <Rating />
                </div>

                <HeartButton />
              </div>

              <Price />

              <div className="mt-5 grid grid-cols-3 gap-2">
                <label className="text-[9px] font-bold">
                  Quantity
                  <select className="mt-1 h-9 w-full rounded-lg border px-2 text-xs">
                    <option>500</option>
                    <option>1000</option>
                    <option>2000</option>
                  </select>
                </label>

                <label className="text-[9px] font-bold">
                  Finish
                  <select className="mt-1 h-9 w-full rounded-lg border px-2 text-xs">
                    <option>Glossy</option>
                    <option>Matt</option>
                  </select>
                </label>

                <label className="text-[9px] font-bold">
                  Corners
                  <select className="mt-1 h-9 w-full rounded-lg border px-2 text-xs">
                    <option>Sharp</option>
                    <option>Round</option>
                  </select>
                </label>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-[10px] font-bold text-green-600">
                  ● In Stock
                </span>

                <CartButton />
              </div>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            12 — ACTION BAR
        ===================================================== */}
        <CardShell number="12">
          <div className="relative">
            <ProductImage className="h-44 rounded-none" />

            <div className="absolute right-4 top-4">
              <HeartButton />
            </div>
          </div>

          <div className="p-5">
            <h3 className="font-black">{product.name}</h3>
            <p className="mt-1 text-xs text-slate-500">
              Corporate grade cards with premium finishes.
            </p>

            <Price />

            <div className="mt-5 flex overflow-hidden rounded-xl bg-slate-950 text-white">
              <button className="flex h-11 flex-1 items-center justify-center gap-2 text-[10px] font-bold">
                <ShoppingCart size={14} />
                Add to Cart
              </button>

              <button className="flex h-11 items-center gap-2 border-l border-white/20 px-4 text-[10px] font-bold">
                <Eye size={14} />
                Quick View
              </button>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            13 — PREMIUM SPLIT DARK
        ===================================================== */}
        <CardShell number="13" className="bg-slate-950">
          <div className="grid min-h-[260px] grid-cols-[0.9fr_1.1fr] text-white">
            <div className="flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center gap-2 text-[9px] font-bold text-amber-400">
                  <Sparkles size={12} />
                  PREMIUM
                </div>

                <h3 className="mt-4 text-2xl font-black">
                  Business
                  <br />
                  Cards
                </h3>

                <p className="mt-3 text-[10px] leading-5 text-white/50">
                  Corporate grade cards with luxury finishes and vibrant
                  printing.
                </p>
              </div>

              <div>
                <Rating dark />
                <Price dark />
                <CartButton dark />
              </div>
            </div>

            <ProductImage className="m-3" />
          </div>
        </CardShell>

        {/* =====================================================
            14 — NEW ARRIVAL
        ===================================================== */}
        <CardShell number="14">
          <div className="grid min-h-[260px] grid-cols-[1fr_1fr]">
            <ProductImage className="m-3" />

            <div className="flex flex-col justify-between p-5 pl-1">
              <div>
                <span className="text-[9px] font-bold text-green-600">
                  ● New Arrival
                </span>

                <h3 className="mt-3 text-lg font-black">{product.name}</h3>

                <p className="mt-2 text-[10px] text-slate-500">
                  300 GSM · Matt Finish · Full Color
                </p>

                <Rating />
                <Price />
              </div>

              <CartButton />
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            15 — DENSE COMMERCE
        ===================================================== */}
        <CardShell number="15">
          <div className="p-4">
            <div className="flex gap-4">
              <ProductImage className="h-28 w-36 shrink-0" />

              <div className="min-w-0 flex-1">
                <div className="flex justify-between">
                  <div>
                    <div className="flex gap-1">
                      <span className="rounded bg-[#CC0001] px-1.5 py-1 text-[8px] font-bold text-white">
                        BEST SELLER
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-1 text-[8px] font-bold">
                        PREMIUM
                      </span>
                    </div>

                    <h3 className="mt-2 font-black">{product.name}</h3>
                  </div>

                  <Heart size={16} />
                </div>

                <Rating />
                <Price compact />
              </div>
            </div>

            <div className="mt-4 border-t pt-4">
              <Features />

              <div className="mt-4 flex gap-2">
                <Quantity />
                <CartButton />
              </div>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            16 — MINIMAL PREMIUM
        ===================================================== */}
        <CardShell number="16">
          <div className="grid min-h-[260px] grid-cols-[0.95fr_1.05fr]">
            <ProductImage className="m-4" />

            <div className="flex flex-col justify-between p-5 pl-1">
              <div>
                <span className="inline-flex rounded-md bg-[#CC0001] px-2 py-1 text-[9px] font-black text-white">
                  -38%
                </span>

                <h3 className="mt-5 text-lg font-black">{product.name}</h3>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Corporate grade cards with premium finishes.
                </p>

                <Rating />
                <Price />
              </div>

              <div className="flex gap-2">
                <HeartButton />
                <CartButton />
              </div>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            17 — CINEMATIC
        ===================================================== */}
        <CardShell number="17" className="bg-slate-950">
          <div className="relative min-h-[260px]">
            <ProductImage className="absolute inset-0 h-full rounded-none opacity-50" />

            <div className="relative flex min-h-[260px] flex-col justify-between p-6 text-white">
              <div>
                <p className="text-[9px] uppercase tracking-widest text-white/50">
                  Business Essentials
                </p>

                <h3 className="mt-3 max-w-[220px] text-2xl font-black leading-tight">
                  Premium Cards That Represent You
                </h3>

                <p className="mt-3 max-w-[220px] text-[10px] text-white/50">
                  High quality print. Premium finish. Lasting impression.
                </p>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <Price dark />
                </div>

                <CartButton dark />
              </div>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            18 — CAROUSEL STYLE
        ===================================================== */}
        <CardShell number="18">
          <div className="grid min-h-[260px] grid-cols-[0.9fr_1.1fr]">
            <div className="relative">
              <ProductImage className="m-3 h-44" />

              <div className="absolute bottom-7 left-0 right-0 flex justify-center gap-1">
                <span className="h-1.5 w-5 rounded-full bg-slate-950" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
              </div>
            </div>

            <div className="flex flex-col justify-between p-5 pl-1">
              <div>
                <div className="flex justify-between">
                  <h3 className="font-black">{product.name}</h3>
                  <Heart size={16} />
                </div>

                <p className="mt-2 text-[10px] text-slate-500">
                  300 GSM · Matt Finish · Full Color
                </p>

                <Rating />
                <Price />
              </div>

              <div>
                <div className="flex gap-2">
                  <button className="h-10 flex-1 rounded-lg border text-[10px] font-bold">
                    Buy Now
                  </button>
                  <CartButton />
                </div>

                <p className="mt-3 text-[9px] text-slate-400">
                  Ships in 24–48 hrs · Free Delivery
                </p>
              </div>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            19 — SOCIAL PROOF
        ===================================================== */}
        <CardShell number="19">
          <div className="grid min-h-[260px] grid-cols-[0.8fr_1.2fr]">
            <div className="flex flex-col justify-center p-6">
              <h3 className="font-serif text-2xl font-bold leading-tight">
                Make a lasting
                <br />
                first impression.
              </h3>

              <p className="mt-2 text-[10px] text-slate-500">
                Premium business cards for your brand.
              </p>

              <Price />

              <div className="mt-4 flex -space-x-2">
                {[1, 2, 3, 4].map((x) => (
                  <div
                    key={x}
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-200 text-[8px] font-bold"
                  >
                    {x}
                  </div>
                ))}
              </div>

              <p className="mt-2 text-[9px] text-slate-400">
                Loved by 320+ businesses
              </p>
            </div>

            <ProductImage className="m-4 ml-0" />
          </div>
        </CardShell>

        {/* =====================================================
            20 — ADVANCED CONFIGURATION
        ===================================================== */}
        <CardShell number="20">
          <div className="grid min-h-[260px] grid-cols-[1fr_0.9fr]">
            <div className="p-5">
              <div className="flex justify-between">
                <div>
                  <h3 className="font-black">{product.name}</h3>
                  <Rating />
                </div>
                <Heart size={17} />
              </div>

              <Price />

              <div className="mt-5 space-y-3">
                <div>
                  <label className="text-[9px] font-bold">Quantity</label>
                  <select className="mt-1 h-9 w-full rounded-lg border px-2 text-xs">
                    <option>500</option>
                    <option>1000</option>
                    <option>2000</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-bold">Finish</label>
                  <div className="mt-1 flex gap-1">
                    {["Glossy", "Matt", "Soft Touch"].map((x) => (
                      <button
                        key={x}
                        className="flex-1 rounded-md border px-1 py-2 text-[8px]"
                      >
                        {x}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-bold">Corners</label>
                  <div className="mt-1 flex gap-2">
                    <button className="h-8 w-8 rounded-md border" />
                    <button className="h-8 w-8 rounded-lg border" />
                    <button className="h-8 w-8 rounded-xl border" />
                  </div>
                </div>
              </div>
            </div>

            <ProductImage className="m-4 ml-0" />
          </div>
        </CardShell>

        {/* =====================================================
            21 — SOFT OFFER
        ===================================================== */}
        <CardShell number="21" className="bg-red-50">
          <div className="grid min-h-[260px] grid-cols-[0.9fr_1.1fr]">
            <div className="relative m-4 overflow-hidden rounded-xl bg-red-100">
              <ProductImage className="h-full opacity-90" />

              <span className="absolute left-3 top-3 rounded-md bg-white px-2 py-1 text-[9px] font-bold text-[#CC0001]">
                New
              </span>
            </div>

            <div className="flex flex-col justify-between p-5 pl-1">
              <div>
                <div className="flex justify-between">
                  <h3 className="font-black">{product.name}</h3>
                  <Heart size={16} />
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Corporate grade cards with luxury finishes and vibrant
                  colors.
                </p>

                <Rating />
                <Price />
              </div>

              <CartButton />
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            22 — BLACK PREMIUM
        ===================================================== */}
        <CardShell number="22" className="bg-[#0E0F09]">
          <div className="relative min-h-[260px] p-5 text-white">
            <div className="flex justify-between">
              <div>
                <h3 className="font-black">{product.name}</h3>
                <p className="mt-1 text-[10px] text-white/50">
                  300 GSM · Matt Finish · Full Color
                </p>
              </div>

              <Heart size={17} />
            </div>

            <div className="mt-5">
              <Rating dark />
              <Price dark />
            </div>

            <div className="mt-5">
              <ProductImage className="h-24" />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-[8px] text-white/50">
              <span className="flex items-center gap-1">
                <ShieldCheck size={12} />
                Secure
              </span>
              <span className="flex items-center gap-1">
                <Truck size={12} />
                Fast Delivery
              </span>
              <span className="flex items-center gap-1">
                <Check size={12} />
                Quality
              </span>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            23 — QUICK VIEW
        ===================================================== */}
        <CardShell number="23">
          <div className="grid min-h-[260px] grid-cols-[1fr_1fr]">
            <ProductImage className="m-4" />

            <div className="flex flex-col justify-between p-5 pl-1">
              <div>
                <div className="flex justify-between">
                  <h3 className="font-black">{product.name}</h3>
                  <Heart size={16} />
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Professional print. Premium feel. Perfect for every
                  business.
                </p>

                <Rating />
                <Price />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSelect(23)}
                  className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border text-[10px] font-bold ${
                    selected === 23 ? "bg-slate-100" : ""
                  }`}
                >
                  <Eye size={14} />
                  {selected === 23 ? "Selected" : "Quick View"}
                </button>

                <CartButton />
              </div>
            </div>
          </div>
        </CardShell>

        {/* =====================================================
            24 — FULL FEATURE PRODUCT
        ===================================================== */}
        <CardShell number="24" className="bg-sky-50">
          <div className="grid min-h-[260px] grid-cols-[0.25fr_0.8fr_0.95fr]">
            <div className="flex flex-col justify-center gap-5 p-4">
              <div>
                <Package size={16} />
                <p className="mt-1 text-[8px] font-bold">300 GSM</p>
              </div>

              <div>
                <Palette size={16} />
                <p className="mt-1 text-[8px] font-bold">Matt Finish</p>
              </div>

              <div>
                <Sparkles size={16} />
                <p className="mt-1 text-[8px] font-bold">Vibrant Print</p>
              </div>
            </div>

            <ProductImage className="my-4" />

            <div className="flex flex-col justify-between p-5 pl-4">
              <div>
                <div className="flex justify-between">
                  <span className="text-[9px] font-bold text-green-600">
                    ● In Stock
                  </span>
                  <Heart size={16} />
                </div>

                <h3 className="mt-3 font-black">{product.name}</h3>

                <Rating />
                <Price />
              </div>

              <div>
                <Quantity />

                <button className="mt-2 h-10 w-full rounded-xl bg-slate-950 text-[10px] font-bold text-white">
                  <ShoppingCart size={14} className="mr-2 inline" />
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </CardShell>
      </div>
    </section>
  );
}                       
