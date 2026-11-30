import React from "react";
import { ShieldCheck, Lock, Eye, FileText, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | AVNIVO India",
  description:
    "Privacy Policy for AVNIVO (www.avnivo.in), complying with the Digital Personal Data Protection (DPDP) Act 2023 and the Information Technology Act 2000 of India.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-secondary text-xs font-bold rounded-full border border-blue-200">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>DPDP Act 2023 Compliant</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-primary font-display">
          Privacy Policy
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
          Effective Date: November 2025 • Governing Law: Republic of India
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm space-y-6 text-xs sm:text-sm text-gray-700 leading-relaxed">
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-blue-950 font-medium text-xs leading-relaxed">
          <strong>Summary:</strong> AVNIVO respects your personal privacy. We do not sell your personal data. We collect only the information necessary to provide product comparison, price alerts, and order processing. Sensitive payment details for external affiliate purchases are handled entirely by third-party retailers.
        </div>

        {/* 1. Overview */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            1. Overview &amp; Scope
          </h2>
          <p>
            This Privacy Policy governs your use of the AVNIVO website (<strong>www.avnivo.in</strong>). AVNIVO operates as an Indian product discovery, comparison, and referral platform. This policy explains how we collect, use, store, and protect your information in compliance with the Digital Personal Data Protection Act, 2023 (DPDP Act) and the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011.
          </p>
        </section>

        {/* 2. Information We Collect */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            2. Information We Collect
          </h2>
          <p>We may collect information in the following circumstances:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-gray-600">
            <li>
              <strong>Account Information:</strong> When you register on AVNIVO, we collect your name, email address, optional contact number, and encrypted authentication tokens.
            </li>
            <li>
              <strong>Direct Store Orders:</strong> If you place an order directly on AVNIVO using our Cash on Delivery (COD) service, we collect your delivery name, shipping address, mobile/WhatsApp number, and pincode to fulfill dispatch.
            </li>
            <li>
              <strong>Communication &amp; Support:</strong> When you contact our support desk, we collect your name, email, phone number, and message history to resolve your inquiry.
            </li>
            <li>
              <strong>Browsing &amp; Technical Identifiers:</strong> Non-personal technical diagnostics, device type, browser version, and anonymized IP logs for fraud detection and security auditing.
            </li>
          </ul>
        </section>

        {/* 3. Payment Data & External Purchases */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            3. Payment Information &amp; External Merchant Purchases
          </h2>
          <p>
            For products indexed via affiliate links (such as Amazon India, Flipkart, or Croma):
          </p>
          <p>
            <strong>AVNIVO does NOT collect, store, or process your credit/debit card numbers, CVVs, net banking passwords, or UPI PINs.</strong> All transactions are executed exclusively on the secure checkout pages of the respective external retailers. Those platforms maintain their own independent privacy and data security policies.
          </p>
        </section>

        {/* 4. Cookies & Affiliate Tracking */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            4. Cookies &amp; Affiliate Referral Tracking
          </h2>
          <p>
            When you click an outbound link to an affiliate partner, a session identifier or cookie may be placed by the partner network (e.g., Amazon Associates Programme) to record that the visit originated from AVNIVO. This cookie does not contain personal financial data and is used solely to verify referral eligibility. You can manage or disable cookies via your browser settings at any time.
          </p>
        </section>

        {/* 5. Purpose of Processing */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            5. Purpose of Data Processing
          </h2>
          <p>Your information is used solely for the following legitimate purposes:</p>
          <ul className="list-disc pl-5 space-y-1 text-xs text-gray-600">
            <li>Fulfilling product delivery for native direct orders.</li>
            <li>Syncing saved wishlist and comparison lists across your devices.</li>
            <li>Delivering requested price drop notices or deal alerts.</li>
            <li>Preventing click fraud, automated scraping, and unauthorized system access.</li>
            <li>Complying with statutory accounting and tax guidelines in India.</li>
          </ul>
        </section>

        {/* 6. Data Rights & Deletion under DPDP 2023 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            6. Your Rights Under the DPDP Act, 2023
          </h2>
          <p>
            As a data principal under Indian law, you have the right to access a summary of personal data held about you, correct inaccuracies, or request complete deletion of your account and stored personal details.
          </p>
          <p>
            To exercise your data privacy rights, please write to our Data Protection Contact at{" "}
            <a href="mailto:support@avnivo.com" className="text-secondary font-semibold hover:underline">
              support@avnivo.com
            </a>.
          </p>
        </section>

        {/* 7. Operator & Entity Details */}
        <section className="space-y-3 pt-3 border-t border-gray-100">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            7. Platform Operator &amp; Legal Placeholders
          </h2>
          <div className="bg-surface p-4 rounded-xl border border-gray-200 text-xs space-y-1.5 text-gray-600">
            <p><strong>Platform Name:</strong> AVNIVO (www.avnivo.in)</p>
            <p><strong>Operating Entity:</strong> [AVNIVO / Rishabh Pal, Operating Entity Placeholder]</p>
            <p><strong>Principal Place of Business:</strong> [Varanasi, Uttar Pradesh, India - Business Address Placeholder]</p>
            <p><strong>Grievance &amp; Compliance Email:</strong> support@avnivo.com</p>
          </div>
        </section>
      </div>
    </div>
  );
}
