import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Phone, Mail, ShieldCheck, FileText } from "lucide-react";
import { Header } from "@/components/navigation/header";
import { Footer } from "@/components/navigation/footer";
import { getStorefrontData } from "@/lib/storefront";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions | PrintKit",
  description:
    "Read PrintKit's terms and conditions covering print order confirmation, artwork requirements, color accuracy, cancellations, reprints, and doorstep delivery.",
};

const TERMS_SECTIONS = [
  {
    number: "01",
    title: "Order Confirmation & Digital Proofing",
    body: "All custom printing orders enter production only after full specification verification, digital proof approval, and order confirmation via WhatsApp or email. Customers are responsible for reviewing spelling, layout, dimensions, and contact details prior to final sign-off.",
  },
  {
    number: "02",
    title: "Artwork Requirements & Color Accuracy",
    body: "Please supply print-ready high-resolution files (300 DPI or vector PDF/AI/CDR in CMYK color mode with appropriate bleed margins). While our commercial presses follow strict calibration standards, minor variations between backlit RGB screens and printed CMYK stock may occur and do not qualify as manufacturing defects.",
  },
  {
    number: "03",
    title: "Pricing, Quotes & Bulk Orders",
    body: "Displayed storefront prices represent standard configuration estimates. Custom dimensions, specialty stocks, spot finishes, and bulk corporate runs are quoted individually. Final invoice totals are confirmed before printing begins.",
  },
  {
    number: "04",
    title: "Cancellations, Returns & Reprints",
    body: "Because every print order is custom-produced to your artwork and specifications, cancellations or changes cannot be processed once production has started. If your delivered order has a verified print defect, damage in transit, or specification mismatch, please notify us within 48 hours of delivery with photos to arrange a prompt reprint.",
  },
  {
    number: "05",
    title: "Turnaround & Doorstep Delivery",
    body: "Production timelines begin after digital proof approval and payment confirmation. Standard dispatch timelines are estimates and may vary slightly during peak seasons or due to third-party courier delays. Safe transit packaging is used for all doorstep deliveries.",
  },
  {
    number: "06",
    title: "Intellectual Property & Content Responsibility",
    body: "By submitting artwork, logos, or designs to PrintKit, you confirm that you own or hold valid rights/licenses to reproduce the submitted materials. PrintKit reserves the right to decline printing content that infringes copyright, trademark, or applicable laws.",
  },
];

export default async function TermsAndConditionsPage() {
  const data = await getStorefrontData();
  const phone = data.settings.phone || "+91 93619 15818";
  const email = data.settings.email || "printkit.in@gmail.com";
  const cleanWhatsapp =
    data.settings.whatsappNumber.replace(/[^0-9]/g, "") || "919361915818";
  const whatsappHref = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    "Hi PrintKit! I'd like to know more about your print services."
  )}`;

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#333333] flex flex-col font-sans">
      <Header products={data.products} settings={data.settings} />

      <main className="flex-1 w-full bg-[#F7F8FC] py-10 sm:py-14 lg:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8">
          {/* Back link */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#475569] hover:text-[#ED1B23] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          {/* Header Card */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-10 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF2F2] border border-[#FCD6D8] text-[#ED1B23] text-[11px] font-bold uppercase tracking-wider">
              <FileText className="w-3.5 h-3.5" />
              <span>Legal &amp; Service Policy</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F1117] tracking-tight">
              Terms &amp; Conditions
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed max-w-2xl">
              Please review the terms governing print production, artwork proofing,
              pricing, and doorstep delivery with{" "}
              <strong className="text-[#0F1117]">
                {data.settings.businessName || "PrintKit"}
              </strong>
              .
            </p>
          </div>

          {/* Terms List */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] divide-y divide-[#E2E8F0] shadow-[0_2px_12px_rgba(15,23,42,0.04)] overflow-hidden">
            {TERMS_SECTIONS.map((section) => (
              <section key={section.number} className="p-6 sm:p-8 space-y-2.5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#FFF2F2] border border-[#FCD6D8] text-[#ED1B23] text-xs font-extrabold shrink-0">
                    {section.number}
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-[#0F1117]">
                    {section.title}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed sm:pl-11">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          {/* Direct Support Card */}
          <div className="bg-[#F4F6FA] rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ED1B23] uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>Need Assistance?</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#0F1117]">
                Questions about your order or terms?
              </h3>
              <p className="text-xs sm:text-sm text-[#64748B]">
                Reach our team directly via WhatsApp or email anytime during business hours.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ED1B23] hover:bg-[#C51017] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>{phone}</span>
              </a>

              <a
                href={`mailto:${email}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#FFF2F2] border border-[#E2E8F0] hover:border-[#ED1B23]/40 text-[#0F1117] hover:text-[#ED1B23] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{email}</span>
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer settings={data.settings} />
    </div>
  );
}
