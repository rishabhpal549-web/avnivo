import React from "react";
import { Package, RotateCcw, AlertCircle, CheckCircle2, HelpCircle, Phone, Mail } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Return & Refund Policy | AVNIVO India",
  description:
    "Comprehensive return, replacement, and refund guidance for affiliate purchases and direct store orders on AVNIVO (www.avnivo.in).",
};

export default function ReturnPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-secondary text-xs font-bold rounded-full border border-blue-200">
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Customer Protection Guidelines</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-primary font-display">
          Return &amp; Refund Policy
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
          Important information regarding returns, replacements, and refunds depending on where your purchase is completed
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm space-y-6 text-xs sm:text-sm text-gray-700 leading-relaxed">
        {/* Important Clarification Banner */}
        <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl text-amber-950 text-xs sm:text-sm space-y-2">
          <strong className="text-amber-900 font-bold block text-sm flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-700" />
            Please Note: How Your Purchase Was Placed
          </strong>
          <p>
            AVNIVO is primarily a <strong>product discovery and price comparison website</strong>. Most products displayed on AVNIVO are purchased directly from external retailers (such as Amazon India, Flipkart, or Meesho). Their respective policies govern those transactions.
          </p>
        </div>

        {/* Section 1: External Affiliate Purchases */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            1. Purchases Completed on External Retailers (Amazon, Flipkart, etc.)
          </h2>
          <p>
            If you clicked a <strong>&quot;Buy Now on Amazon&quot;</strong>, <strong>&quot;Buy on Flipkart&quot;</strong>, or similar external merchant button on AVNIVO:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-gray-600">
            <li>
              <strong>Governing Policy:</strong> The return, replacement, cancellation, and refund window is determined solely by the seller and platform where you finalized payment.
            </li>
            <li>
              <strong>How to Request a Return or Refund:</strong>
              <ol className="list-decimal pl-5 space-y-1 mt-1 text-gray-600">
                <li>Log into your account on the retailer&apos;s app or website (e.g., Amazon.in).</li>
                <li>Navigate to <em>&quot;Your Orders&quot;</em>.</li>
                <li>Select the relevant item and click <em>&quot;Return or Replace Items&quot;</em>.</li>
                <li>Choose your reason and follow the retailer&apos;s doorstep return pickup or refund instructions.</li>
              </ol>
            </li>
            <li>
              <strong>Refund Processing:</strong> Refunds for external merchant orders are credited directly to your original payment method (bank account, card, or Amazon Pay balance) by that merchant. AVNIVO does not hold or process those funds.
            </li>
          </ul>
        </section>

        {/* Section 2: AVNIVO Direct Store Orders */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            2. Direct Store Purchases (Cash on Delivery Orders Placed on AVNIVO)
          </h2>
          <p>
            For select authentic products where you placed an order directly through our native <strong>Cash on Delivery (COD) / Direct Order</strong> checkout on AVNIVO:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-gray-600">
            <li>
              <strong>Transit Damage or Defective Products:</strong> If an item arrives damaged, defective, or incorrect, please notify our team within <strong>48 hours of delivery</strong> with photos of the package and product.
            </li>
            <li>
              <strong>Replacement Support:</strong> We will coordinate a hassle-free replacement or resolution for verified transit damages or manufacturer defects.
            </li>
            <li>
              <strong>Cancellation Prior to Dispatch:</strong> You may cancel a direct COD order at any time before dispatch by messaging our support desk or confirming via phone when our verification agent calls you.
            </li>
          </ul>
        </section>

        {/* Section 3: How to Contact Support */}
        <section className="space-y-3 pt-3 border-t border-gray-100">
          <h2 className="text-base sm:text-lg font-bold text-primary font-display">
            3. Need Assistance with an Order?
          </h2>
          <p>
            If you need clarification regarding an order or require support:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="bg-surface p-4 rounded-xl border border-gray-200 space-y-1 text-xs">
              <span className="font-bold text-primary block">Support Email</span>
              <a href="mailto:support@avnivo.com" className="text-secondary font-semibold hover:underline">
                support@avnivo.com
              </a>
              <span className="text-gray-400 block text-[11px]">Include your order number &amp; item details</span>
            </div>

            <div className="bg-surface p-4 rounded-xl border border-gray-200 space-y-1 text-xs">
              <span className="font-bold text-primary block">Contact Desk</span>
              <span className="text-gray-600 block">
                [Phone: Available upon inquiry / Editable Business Phone Placeholder]
              </span>
              <span className="text-gray-400 block text-[11px]">Operating Location: [Varanasi, UP, India Placeholder]</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
