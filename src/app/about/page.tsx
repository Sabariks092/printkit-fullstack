import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Palette,
  Zap,
  MessageCircle,
  BadgeCheck,
  Target,
  Eye,
  Users,
  PackageCheck,
  Layers,
  MousePointerClick,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { Header } from "@/components/navigation/header";
import { Footer } from "@/components/navigation/footer";
import { getStorefrontData } from "@/lib/storefront";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us | PrintKit",
  description:
    "PrintKit.in is a modern print service — from business cards to large-format banners, ordered on WhatsApp and delivered to your doorstep.",
};

/* Pastel card tints shared by every card on this page (same set as the product cards). */
const TINT = {
  cream: "bg-[#F9F2E0]",
  peach: "bg-[#FFEAEB]",
  blue: "bg-[#DFF6FF]",
  purple: "bg-[#FBE8FE]",
};

const STATS: { icon: LucideIcon; value: string; label: string; bg: string }[] = [
  { icon: Users, value: "500+", label: "Happy Customers", bg: TINT.cream },
  { icon: PackageCheck, value: "2000+", label: "Orders Delivered", bg: TINT.peach },
  { icon: Layers, value: "50+", label: "Product Types", bg: TINT.blue },
];

const MISSION_VISION: { icon: LucideIcon; title: string; text: string; bg: string }[] = [
  {
    icon: Target,
    title: "Our Mission",
    text: "To simplify the printing process by combining technology and creativity, making high-quality print accessible for everyone.",
    bg: TINT.purple,
  },
  {
    icon: Eye,
    title: "Our Vision",
    text: "To become the most trusted online printing platform — known for speed, quality, and a seamless customer experience.",
    bg: TINT.cream,
  },
];

const VALUES: { icon: LucideIcon; title: string; desc: string; bg: string }[] = [
  {
    icon: Palette,
    title: "Creative Excellence",
    desc: "Every design we touch goes through layers of creative thinking to make your brand stand out.",
    bg: TINT.cream,
  },
  {
    icon: Zap,
    title: "Fast Turnaround",
    desc: "We understand deadlines. Get your prints designed, approved, and delivered with lightning speed.",
    bg: TINT.peach,
  },
  {
    icon: MessageCircle,
    title: "WhatsApp-First",
    desc: "No complicated portals. Just chat with us on WhatsApp — order, track, and communicate with ease.",
    bg: TINT.blue,
  },
  {
    icon: BadgeCheck,
    title: "Quality Guaranteed",
    desc: "We use top-grade materials and printing techniques so every product exceeds your expectations.",
    bg: TINT.purple,
  },
];

const STEPS: { icon: LucideIcon; title: string; desc: string }[] = [
  {
    icon: MousePointerClick,
    title: "Pick your product",
    desc: "Choose a product, size and quantity — see the price instantly.",
  },
  {
    icon: MessageCircle,
    title: "Confirm on WhatsApp",
    desc: "Share your artwork or brief, approve the proof, and you're set.",
  },
  {
    icon: Truck,
    title: "Delivered to you",
    desc: "We print, pack and deliver your order right to your doorstep.",
  },
];

/** Section heading in the site's soft heading style. */
function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="text-center space-y-2">
      <h2 className="text-[22px] sm:text-[28px] font-semibold text-[#3A3B35] tracking-tight">
        {title}
      </h2>
      {sub && <p className="text-sm text-[#555555]">{sub}</p>}
    </div>
  );
}

/** White rounded icon tile used on every pastel card. */
function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div className="w-11 h-11 rounded-xl bg-white text-[#CC0001] flex items-center justify-center shadow-xs shrink-0">
      <Icon className="w-5 h-5" />
    </div>
  );
}

export default async function AboutPage() {
  const data = await getStorefrontData();
  const businessName = data.settings.businessName || "PrintKit";
  const cleanWhatsapp =
    data.settings.whatsappNumber.replace(/[^0-9]/g, "") || "919361915818";
  const whatsappHref = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    `Hi ${businessName}! I'd like to start a print order.`
  )}`;

  return (
    <div className="min-h-screen bg-white text-[#333333] flex flex-col font-sans">
      <Header products={data.products} settings={data.settings} />

      <main className="flex-1 w-full">
        {/* 1. Hero + stats */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14 pb-12 sm:pb-16">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-4 sm:gap-5">
            {/* <span className="px-3.5 py-1 rounded-full bg-[#FFF2F2] text-[#CC0001] text-[11px] sm:text-xs font-semibold uppercase tracking-widest">
              About PrintKit
            </span> */}
            <h1 className="text-[28px] sm:text-[42px] font-semibold text-[#3A3B35] tracking-tight leading-[1.2]">
              Printing made <span className="text-[#CC0001]">simple</span>,
              <br className="hidden sm:block" /> designs made{" "}
              <span className="text-[#CC0001]">stunning</span>.
            </h1>
            <p className="max-w-2xl text-sm sm:text-base text-[#555555] leading-relaxed">
              PrintKit.in is your one-stop modern print service — from business
              cards to large-format banners, all handled online and delivered to
              your doorstep.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5 pt-1">
              <Link
                href="/#products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#CC0001] hover:bg-[#A80001] text-white text-sm font-semibold transition-colors"
              >
                Explore Products
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-[#CC0001] hover:text-[#A80001] underline underline-offset-4 decoration-[1.5px]"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <ul className="mt-10 sm:mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 max-w-4xl mx-auto">
            {STATS.map(({ icon, value, label, bg }) => (
              <li key={label} className={`${bg} rounded-2xl p-5 flex items-center gap-4`}>
                <IconTile icon={icon} />
                <div>
                  <strong className="block text-2xl sm:text-[28px] font-semibold text-[#0E0F09] leading-none">
                    {value}
                  </strong>
                  <span className="text-xs sm:text-sm text-[#555555]">{label}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 2. Story + Mission / Vision */}
        {/* <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
            <div className="space-y-4 text-center lg:text-left">
              <h2 className="text-[22px] sm:text-[28px] font-semibold text-[#3A3B35] tracking-tight">
                Our Story
              </h2>
              <p className="text-sm sm:text-base text-[#555555] leading-relaxed">
                PrintKit was born out of a frustration — the endless back-and-forth
                at local print shops, unclear pricing, and slow delivery. We set out
                to build something better.
              </p>
              <p className="text-sm sm:text-base text-[#555555] leading-relaxed">
                By combining smart design tools with WhatsApp-based ordering, we
                created a platform that feels personal yet powerful. Since launch,
                we&apos;ve helped hundreds of businesses and individuals bring their
                ideas to print.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {MISSION_VISION.map(({ icon, title, text, bg }) => (
                <div key={title} className={`${bg} rounded-2xl p-6 space-y-3`}>
                  <IconTile icon={icon} />
                  <h3 className="text-base font-semibold text-[#0E0F09]">{title}</h3>
                  <p className="text-sm text-[#555555] leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section> */}

        {/* 3. Why customers love PrintKit (unchanged) */}
        <section className="bg-[#F8F9FB] py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <SectionHeading
              title="Why Customers Love PrintKit"
              sub="Built on four pillars that define everything we do."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {VALUES.map(({ icon, title, desc, bg }) => (
                <div key={title} className={`${bg} rounded-2xl p-6 space-y-3`}>
                  <IconTile icon={icon} />
                  <h3 className="text-base font-semibold text-[#0E0F09]">{title}</h3>
                  <p className="text-sm text-[#555555] leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. How ordering works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
          <SectionHeading
            title="How It Works"
            sub="From idea to doorstep in three easy steps."
          />
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {STEPS.map(({ icon: Icon, title, desc }, idx) => (
              <li
                key={title}
                className="relative rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-3"
              >
                <span className="absolute top-5 right-6 text-[40px] font-semibold leading-none text-[#F3F4F6] select-none">
                  0{idx + 1}
                </span>
                <div className="w-11 h-11 rounded-xl bg-[#FFF2F2] text-[#CC0001] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#0E0F09]">{title}</h3>
                <p className="text-sm text-[#555555] leading-relaxed">{desc}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 5. CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-20">
          <div className="rounded-3xl bg-[#FFEAEB] px-6 py-10 sm:px-12 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6 text-center md:text-left">
            <div className="space-y-2">
              <h2 className="text-[22px] sm:text-[28px] font-semibold text-[#3A3B35] tracking-tight">
                Ready to print something amazing?
              </h2>
              <p className="text-sm sm:text-base text-[#555555]">
                Reach us on WhatsApp and get your order started in minutes.
              </p>
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 self-center inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#CC0001] hover:bg-[#A80001] text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>
        </section>
      </main>

      <Footer settings={data.settings} />
    </div>
  );
}
