import React from "react";
import { AvnivoLogo } from "@/components/common/AvnivoLogo";
import { ShieldCheck, Compass, Scale, Sparkles, ArrowRight, CheckCircle2, Building, Mail, MapPin } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "About AVNIVO – Smart Product Discovery & Price Comparison | India",
  description:
    "Learn about AVNIVO, India's dedicated product discovery and price comparison engine. We help smart consumers discover authentic products at verified prices across top retailers.",
};

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
        <div className="flex justify-center">
          <AvnivoLogo size="lg" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-secondary text-xs font-bold rounded-full border border-blue-200 mt-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>India&apos;s Independent Discovery Engine</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-primary font-display leading-tight">
          Empowering Indian Consumers with Smart Price Discovery
        </h1>
        <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
          AVNIVO (<strong>www.avnivo.in</strong>) was built to solve a simple yet frustrating problem: Indian shoppers having to switch between multiple apps and websites just to check whether an item is genuine and where it is available at the best price.
        </p>
      </div>

      {/* 3 Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-gray-100 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-secondary flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-primary font-display">1. Discover Products</h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            Curated merchandise across kitchen accessories, mobile essentials, lifestyle gadgets, books, and fitness gear without cluttered or duplicate listings.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-gray-100 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Scale className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-primary font-display">2. Compare Genuine Prices</h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            Real-time indicative pricing and deal alerts across major marketplaces including Amazon India, Flipkart, and Meesho so you never overpay.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-gray-100 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-primary font-display">3. Zero Extra Cost</h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            AVNIVO is 100% free for shoppers. You purchase directly on the merchant platform with manufacturer warranties and official customer protections.
          </p>
        </div>
      </div>

      {/* How AVNIVO Works & Affiliate Model */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm mb-16 space-y-6 text-xs sm:text-sm text-gray-700 leading-relaxed">
        <h2 className="text-xl sm:text-2xl font-bold text-primary font-display">
          How AVNIVO Works & Our Business Model
        </h2>

        <p>
          AVNIVO is a digital product discovery and referral platform. We organize, categorize, and showcase trending and useful consumer goods. When you click <strong>&quot;Buy Now on Amazon&quot;</strong> or other retailer buttons on our website:
        </p>

        <ul className="list-disc pl-5 space-y-2 text-xs text-gray-600">
          <li>You are forwarded seamlessly to the verified merchant&apos;s official product page.</li>
          <li>Your order, payment, packaging, and courier delivery are handled exclusively by that authorized retailer.</li>
          <li>As an affiliate partner (such as the Amazon Associates Programme), AVNIVO may earn a small referral commission at <strong>no extra cost to you</strong>. The price you pay is identical or lower through exclusive verified offers.</li>
          <li>We also support select direct store items with Cash on Delivery (COD) for authentic local products where noted.</li>
        </ul>

        <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-900">
          <strong>Consumer Promise:</strong> We never accept payments to artificially rank inferior products. Our discovery algorithms and highlights are curated strictly on consumer utility, authentic ratings, and genuine value.
        </div>
      </div>

      {/* Business Details & Official Placeholders */}
      <div className="bg-surface rounded-3xl p-6 sm:p-8 border border-gray-200/80 mb-16 space-y-4">
        <h3 className="text-base font-bold text-primary font-display flex items-center gap-2">
          <Building className="w-4 h-4 text-secondary" />
          Business & Operator Information
        </h3>
        <p className="text-xs text-gray-500">
          The following details represent our platform operator and official communication channels:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-white p-3.5 rounded-xl border border-gray-200">
            <span className="text-[10px] font-bold text-gray-400 uppercase block">Platform Brand</span>
            <span className="font-semibold text-primary">AVNIVO (avnivo.in)</span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-gray-200">
            <span className="text-[10px] font-bold text-gray-400 uppercase block">Operating Entity</span>
            <span className="font-semibold text-primary">[AVNIVO / Rishabh Pal, Sole Proprietorship / Operating Entity Placeholder]</span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-gray-200">
            <span className="text-[10px] font-bold text-gray-400 uppercase block">Operating Location</span>
            <span className="font-semibold text-primary">[Varanasi, Uttar Pradesh, India - Business Location Placeholder]</span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-gray-200">
            <span className="text-[10px] font-bold text-gray-400 uppercase block">Support & Inquiries Email</span>
            <span className="font-semibold text-secondary">support@avnivo.com</span>
          </div>
        </div>
      </div>

      {/* CTA Box */}
      <div className="bg-gradient-to-r from-primary to-primary-light text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold text-accent uppercase tracking-widest">
            Start Exploring
          </span>
          <h2 className="text-xl sm:text-2xl font-black font-display mt-1">
            Discover What Smart Indian Shoppers Are Buying
          </h2>
          <p className="text-xs text-gray-300 mt-1 max-w-md">
            Browse our catalog of verified deals, compare prices, and shop with confidence.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary-dark text-white font-bold px-6 py-3 rounded-2xl text-xs shadow-md transition-all"
          >
            <span>Browse Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold px-5 py-3 rounded-2xl text-xs border border-white/20 transition-all"
          >
            <span>All Categories</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
