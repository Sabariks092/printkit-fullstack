"use client";

import React, { useState } from "react";
import { Phone, Mail, MapPin, Send, CheckCircle, ShieldCheck, ExternalLink } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faInstagram,
  faFacebookF,
  faLinkedinIn,
  faYoutube,
  faXTwitter,
} from "@fortawesome/free-brands-svg-icons";
import { DEFAULT_PRODUCTS, DEFAULT_SITE_SETTINGS } from "@/data/defaults";
import type { ProductItem, SiteSettings } from "@/types/cms";

interface ContactUsProps {
  settings?: SiteSettings;
  products?: ProductItem[];
}

export function ContactUs({
  settings = DEFAULT_SITE_SETTINGS,
  products = DEFAULT_PRODUCTS,
}: ContactUsProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    product: products[0]?.name || "Business Cards",
    quantity: "500",
    message: "",
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "Could not submit your quote request.");
      }

      setIsSubmitted(true);
      setTimeout(() => {
        setIsSubmitted(false);
        setFormData({
          name: "",
          email: "",
          phone: "",
          product: products[0]?.name || "Business Cards",
          quantity: "500",
          message: "",
        });
      }, 5000);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to submit quote request."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const cleanTel = settings.phone.replace(/[^+0-9]/g, "");
  const socials = [
    { icon: faInstagram, label: "Instagram", url: settings.instagramUrl },
    { icon: faFacebookF, label: "Facebook", url: settings.facebookUrl },
    { icon: faLinkedinIn, label: "LinkedIn", url: settings.linkedinUrl },
    { icon: faYoutube, label: "YouTube", url: settings.youtubeUrl },
    { icon: faXTwitter, label: "X (Twitter)", url: settings.twitterUrl },
  ].filter((s) => s.url && s.url.trim().length > 0);

  return (
    <section
      id="contact"
      className="w-full bg-white py-16 lg:py-24 font-sans border-b border-[#E5E7EB]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-start max-w-3xl space-y-3 mx-auto lg:mx-0">
          <span className="text-xs font-bold uppercase tracking-widest text-[#CC0001] mb-2">
            Direct Print Engineer Desk
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0E0F09] tracking-tight">
            Connect With Our Print Desk
          </h2>
        </div>

        {/* Dual Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Contact Desk Cards Hub */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs flex items-start gap-4 hover:border-[#CC0001] transition-colors">
              <div className="w-11 h-11 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] flex items-center justify-center text-[#CC0001] shrink-0 mt-0.5">
                <Phone className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-[#0E0F09]">Direct Call Hotline</h4>
                <a
                  href={`tel:${cleanTel}`}
                  className="text-sm font-extrabold text-[#CC0001] hover:underline block mt-0.5"
                >
                  {settings.phone}
                </a>
                <p className="text-[11px] text-[#6B7280] mt-1 font-medium">
                  {settings.workingHours}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs flex items-start gap-4 hover:border-[#CC0001] transition-colors">
              <div className="w-11 h-11 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] flex items-center justify-center text-[#CC0001] shrink-0 mt-0.5">
                <Mail className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-[#0E0F09]">Official Email Support</h4>
                <a
                  href={`mailto:${settings.email}`}
                  className="text-sm font-bold text-[#0E0F09] hover:text-[#CC0001] block mt-0.5"
                >
                  {settings.email}
                </a>
                <p className="text-[11px] text-[#6B7280] mt-1 font-medium">
                  Guaranteed email response within 2 business hours
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs space-y-3 hover:border-[#CC0001] transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] flex items-center justify-center text-[#CC0001] shrink-0 mt-0.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-[#0E0F09]">Production Facility</h4>
                  <p className="text-xs text-[#555555] mt-0.5 leading-relaxed font-medium">
                    {settings.address}
                  </p>
                  {settings.mapDirectionsUrl && (
                    <a
                      href={settings.mapDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#CC0001] hover:underline mt-2"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              {settings.mapEmbedUrl && (
                <div className="rounded-xl overflow-hidden border border-[#E5E7EB] h-44">
                  <iframe
                    src={settings.mapEmbedUrl}
                    title="PrintKit Studio Location Map"
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>

            {socials.length > 0 && (
              <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs space-y-3 hover:border-[#CC0001] transition-colors">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0E0F09]">
                    Social Media Connections
                  </h4>
                  {settings.socialHandle && (
                    <span className="text-[11px] font-mono text-[#CC0001] font-bold">
                      {settings.socialHandle}
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#555555] font-medium">
                  Follow our official handles for print showcases, behind-the-scenes offset press runs, and design tips.
                </p>

                <div className="flex items-center gap-3 pt-1">
                  {socials.map((social, sIdx) => (
                    <a
                      key={sIdx}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0E0F09] via-[#CC0001] to-[#8A0001] hover:from-[#CC0001] hover:via-[#8A0001] hover:to-[#0E0F09] text-white flex items-center justify-center shadow-md transition-all hover:scale-110 active:scale-95 cursor-pointer border border-white/20 group shrink-0"
                    >
                      <FontAwesomeIcon
                        icon={social.icon}
                        className="text-base group-hover:scale-110 transition-transform"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Custom Quote & Inquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-[24px] p-6 sm:p-10 border border-[#E5E7EB] shadow-lg relative">
            {isSubmitted ? (
              <div className="py-16 flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-xs">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0E0F09]">
                  Inquiry Received!
                </h3>
                <p className="text-xs sm:text-sm text-[#555555] max-w-md leading-relaxed font-medium">
                  Thank you, <span className="font-bold text-[#0E0F09]">{formData.name}</span>. Our senior print engineer will review your specs and contact you within 2 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB]">
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#0E0F09]">
                      Custom Print Specification Form
                    </h3>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      Fill out your job details below to get an accurate quotation.
                    </p>
                  </div>
                </div>

                {submitError && (
                  <div className="p-3 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] text-xs font-semibold text-[#CC0001]">
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0E0F09] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Vikram Sharma"
                      className="w-full px-4 py-3 bg-[#F8F9FB] border border-[#E5E7EB] rounded-xl text-xs font-medium focus:border-[#CC0001] focus:ring-2 focus:ring-[#CC0001]/20 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0E0F09] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. vikram@company.com"
                      className="w-full px-4 py-3 bg-[#F8F9FB] border border-[#E5E7EB] rounded-xl text-xs font-medium focus:border-[#CC0001] focus:ring-2 focus:ring-[#CC0001]/20 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0E0F09] mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-3 bg-[#F8F9FB] border border-[#E5E7EB] rounded-xl text-xs font-medium focus:border-[#CC0001] focus:ring-2 focus:ring-[#CC0001]/20 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0E0F09] mb-1.5">
                      Select Product
                    </label>
                    <select
                      name="product"
                      value={formData.product}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-[#F8F9FB] border border-[#E5E7EB] rounded-xl text-xs font-bold focus:border-[#CC0001] focus:ring-2 focus:ring-[#CC0001]/20 outline-none transition-all"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                      <option value="Other Custom Spec">Other Custom Spec</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0E0F09] mb-1.5">
                      Quantity
                    </label>
                    <input
                      type="text"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      placeholder="e.g. 500 / 1000"
                      className="w-full px-4 py-3 bg-[#F8F9FB] border border-[#E5E7EB] rounded-xl text-xs font-medium focus:border-[#CC0001] focus:ring-2 focus:ring-[#CC0001]/20 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0E0F09] mb-1.5">
                    Job Specifications & Additional Notes
                  </label>
                  <textarea
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Provide exact size (e.g. 3.5x2 inch), paper stock (e.g. 350 GSM Velvet), lamination preference, or urgent delivery date..."
                    className="w-full px-4 py-3 bg-[#F8F9FB] border border-[#E5E7EB] rounded-xl text-xs font-medium focus:border-[#CC0001] focus:ring-2 focus:ring-[#CC0001]/20 outline-none transition-all resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-8 py-3.5 rounded-xl bg-[#CC0001] hover:bg-[#A80001] text-white font-extrabold text-xs shadow-lg shadow-[#CC0001]/25 transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-95 disabled:opacity-70"
                  >
                    <span>{isSubmitting ? "Submitting Request..." : "Submit Quote Request"}</span>
                    <Send className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2 text-[11px] text-[#6B7280]">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>No Spam Guarantee • 100% Confidential</span>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ContactUs;
