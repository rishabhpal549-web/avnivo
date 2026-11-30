import React from "react";
import { FileText, ShieldAlert, Scale, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Terms and Conditions of Use | AVNIVO India",
  description:
    "Terms and conditions governing the use of AVNIVO (www.avnivo.in), an Indian shopping discovery and price comparison platform.",
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-secondary text-xs font-bold rounded-full border border-blue-200">
          <FileText className="w-3.5 h-3.5" />
          <span>Legal Agreement</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-primary font-display">
          Terms &amp; Conditions of Service
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
          Last Updated: November 2025 • Governed by the Laws of the Republic of India
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm space-y-6 text-xs sm:text-sm text-gray-700 leading-relaxed">
        {/* 1. Acceptance */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            1. Acceptance of Terms
          </h2>
          <p>
            Welcome to AVNIVO (<strong>www.avnivo.in</strong>). By accessing, browsing, or using our website, services, and search tools, you acknowledge that you have read, understood, and agreed to be legally bound by these Terms and Conditions and our Privacy Policy. If you do not agree to these terms, please do not use this platform.
          </p>
        </section>

        {/* 2. Nature of Service & Intermediary Role */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            2. Platform Nature &amp; Intermediary Status
          </h2>
          <p>
            AVNIVO acts primarily as an electronic product discovery, search, comparison, and referral directory under Section 79 of India&apos;s Information Technology Act, 2000.
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-gray-600">
            <li>
              <strong>Affiliate Referral Products:</strong> For goods listed with external merchant offers (such as Amazon India, Flipkart, or Meesho), AVNIVO does <em>not</em> manufacture, sell, store, pack, or courier the merchandise. Your transaction occurs directly with the respective third-party retailer, and their terms of sale, returns, and warranties apply exclusively.
            </li>
            <li>
              <strong>Direct Store Purchases:</strong> Where explicitly indicated (such as native Cash on Delivery items), AVNIVO acts as the facilitating storefront. Order verification and delivery updates will be communicated directly to your verified phone number.
            </li>
          </ul>
        </section>

        {/* 3. Pricing, Offers & Stock Disclaimer */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            3. Pricing, Availability &amp; Disclaimer
          </h2>
          <p>
            While AVNIVO strives to maintain accurate and up-to-date pricing data, prices and inventory on e-commerce platforms fluctuate dynamically.
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs text-gray-600">
            <li>Indicative prices displayed on AVNIVO are sourced from publicly available feeds, partner APIs, or manual audits.</li>
            <li>The final binding price is the price confirmed on the merchant&apos;s official checkout page at the exact moment of order placement.</li>
            <li>AVNIVO is not liable for typographical errors, sudden coupon expirations, or merchant out-of-stock notices.</li>
          </ul>
        </section>

        {/* 4. Affiliate Disclosure Notice */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            4. Affiliate Relationships &amp; Referral Fees
          </h2>
          <p>
            AVNIVO participates in various affiliate programs, including the Amazon Associates India Programme. We may earn an advertising referral commission when you purchase through links on this platform at <strong>zero extra charge to you</strong>. For a full breakdown, please review our dedicated{" "}
            <Link href="/affiliate-disclosure" className="text-secondary font-semibold hover:underline">
              Affiliate Disclosure
            </Link>.
          </p>
        </section>

        {/* 5. Acceptable User Conduct */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            5. User Conduct &amp; Prohibited Actions
          </h2>
          <p>You agree not to:</p>
          <ul className="list-disc pl-5 space-y-1 text-xs text-gray-600">
            <li>Deploy automated scrapers, crawlers, or bots to harvest catalog data without prior written authorization.</li>
            <li>Engage in simulated or fraudulent click activity on outbound affiliate links.</li>
            <li>Transmit malicious code, viruses, or disruptive scripts to AVNIVO servers.</li>
            <li>Impersonate any person, business, or retail partner.</li>
          </ul>
        </section>

        {/* 6. Intellectual Property */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            6. Intellectual Property Rights
          </h2>
          <p>
            The AVNIVO brand name, logo, website layout, algorithms, and original content are the intellectual property of the operator. All third-party trademarks, logos (such as Amazon, Flipkart, Croma), and merchant imagery remain the property of their respective owners and are displayed strictly for descriptive and identification purposes under Indian trademark fair dealing.
          </p>
        </section>

        {/* 7. Governing Law & Jurisdiction */}
        <section className="space-y-3 pt-3 border-t border-gray-100">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            7. Governing Law &amp; Legal Placeholders
          </h2>
          <p>
            These terms shall be governed by and construed in accordance with the substantive laws of India. Any disputes arising out of your use of the platform shall be subject to the exclusive jurisdiction of the competent courts in India.
          </p>

          <div className="bg-surface p-4 rounded-xl border border-gray-200 text-xs space-y-1.5 text-gray-600">
            <p><strong>Operating Entity:</strong> [AVNIVO / Rishabh Pal, Operating Entity Placeholder]</p>
            <p><strong>Operating Location:</strong> [Varanasi, Uttar Pradesh, India - Business Location Placeholder]</p>
            <p><strong>Official Contact Email:</strong> support@avnivo.com</p>
            <p><strong>Dispute Jurisdiction:</strong> [Varanasi, Uttar Pradesh, India - Legal Jurisdiction Placeholder]</p>
          </div>
        </section>
      </div>
    </div>
  );
}
