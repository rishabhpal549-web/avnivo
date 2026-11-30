import React from "react";
import { ShieldCheck, Info, ExternalLink, CheckCircle2, HelpCircle } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Affiliate Disclosure & Consumer Transparency | AVNIVO India",
  description:
    "Transparent statutory disclosure regarding AVNIVO's affiliate partnerships, including the Amazon Associates Program and other retailer networks in India.",
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-secondary text-xs font-bold rounded-full border border-blue-200">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Statutory Consumer Transparency</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-primary font-display">
          Affiliate Marketing Disclosure
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
          In compliance with the Consumer Protection (E-Commerce) Rules 2020 and global affiliate transparency guidelines
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm space-y-6 text-xs sm:text-sm text-gray-700 leading-relaxed">
        {/* Key Takeaway Box */}
        <div className="p-5 bg-blue-50 border border-blue-200 rounded-2xl text-blue-950 text-xs sm:text-sm space-y-2">
          <strong className="text-secondary font-bold block text-sm">Key Summary for Consumers:</strong>
          <p>
            AVNIVO (<strong>www.avnivo.in</strong>) is a free product discovery and price comparison platform. When you click on product links leading to retailer websites (such as Amazon India, Flipkart, or Meesho) and make a qualifying purchase, AVNIVO may receive a small advertising referral fee or commission.
          </p>
          <p className="font-semibold text-primary">
            ✓ This NEVER increases the price you pay. You pay the exact same (or lower) price as visiting the merchant directly.
          </p>
        </div>

        {/* 1. How Our Business Model Operates */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            1. How AVNIVO Sustains Free Product Discovery
          </h2>
          <p>
            Operating a comprehensive price comparison engine requires continuous web monitoring, reliable hosting infrastructure, catalog verification, and regular price checks. Rather than charging subscription fees or gatekeeping content behind paywalls, AVNIVO monetizes through legitimate affiliate marketing relationships with established retail platforms.
          </p>
        </section>

        {/* 2. Specific Affiliate Program Declarations */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            2. Program Participation Statements
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-xs text-gray-600">
            <li>
              <strong>Amazon Associates Programme:</strong> AVNIVO participates in the Amazon Associates Programme, an affiliate advertising initiative designed to provide a means for websites to earn referral fees by advertising and linking to Amazon.in. As an Amazon Associate, AVNIVO earns from qualifying purchases.
            </li>
            <li>
              <strong>Flipkart Affiliate Network:</strong> AVNIVO may feature product links associated with the Flipkart Affiliate Programme, earning nominal commissions on verified consumer transactions.
            </li>
            <li>
              <strong>Other Retail Networks:</strong> Where indicated, AVNIVO may link to additional verified Indian retail platforms (such as Meesho, Croma, or brand direct portals) under standard affiliate or partner referral frameworks.
            </li>
          </ul>
        </section>

        {/* 3. Cost to the Consumer */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            3. Zero Extra Cost to You
          </h2>
          <p>
            Commissions are paid directly by the merchants from their marketing budgets. Whether you navigate directly to a merchant or click through AVNIVO, the price, discounts, bank offers, and delivery terms remain 100% identical. In fact, AVNIVO frequently highlights verified discount codes and price drops that help you spend less.
          </p>
        </section>

        {/* 4. Editorial Integrity & Unbiased Listings */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            4. Editorial Independence &amp; Trust
          </h2>
          <p>
            We take our responsibility to Indian shoppers seriously:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs text-gray-600">
            <li>We do not artificially manipulate product recommendations simply because a merchant offers a higher commission percentage.</li>
            <li>We do not fabricate fake reviews, star ratings, or inflated original MRP values.</li>
            <li>Our priority is always to help you discover authentic products with genuine utility and verified pricing.</li>
          </ul>
        </section>

        {/* 5. Direct Store Purchases Distinction */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            5. Affiliate Links vs. Direct Store Orders
          </h2>
          <p>
            Please note the distinction between our two product types:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-gray-600">
            <li>
              <strong>External Affiliate Offers (Amazon, Flipkart, etc.):</strong> Completed entirely on the retailer&apos;s site. Shipping, packaging, billing, and returns are managed exclusively by that retailer.
            </li>
            <li>
              <strong>AVNIVO Direct Orders:</strong> Select local products available for direct purchase via Cash on Delivery (COD) on AVNIVO. These orders are verified and dispatched directly through our courier partners.
            </li>
          </ul>
        </section>

        {/* 6. Questions & Compliance Contact */}
        <section className="space-y-3 pt-3 border-t border-gray-100">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            6. Inquiries Regarding Disclosures
          </h2>
          <p>
            If you have questions regarding any link on our platform or wish to inquire about our compliance practices, please reach out to our team:
          </p>
          <div className="bg-surface p-4 rounded-xl border border-gray-200 text-xs space-y-1 text-gray-600">
            <p><strong>Platform:</strong> AVNIVO (www.avnivo.in)</p>
            <p><strong>Compliance Email:</strong> support@avnivo.com</p>
            <p><strong>Operating Entity:</strong> [AVNIVO / Rishabh Pal, Operating Entity Placeholder]</p>
          </div>
        </section>
      </div>
    </div>
  );
}
