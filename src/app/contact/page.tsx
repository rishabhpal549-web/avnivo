"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, Clock, ShieldCheck, HelpCircle } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState("GENERAL");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, type, subject, message }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(data.message || "Thank you. Your message has been sent successfully. Our team will get back to you shortly.");
        setName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      } else {
        setErrorMsg(data.error || "Failed to submit inquiry. Please try again.");
      }
    } catch {
      setErrorMsg("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-secondary text-xs font-bold rounded-full border border-blue-200">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Help &amp; Support Desk</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-primary font-display">
          Contact Us &amp; Support
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
          Have a question about a product listing, price comparison, or need assistance? Send us a message and our support team will assist you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold text-primary font-display mb-2">
            Send Us a Message
          </h2>
          <p className="text-xs text-gray-500 mb-6">
            Fill in the details below and we will respond via email as soon as possible.
          </p>

          {successMsg && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 text-xs rounded-2xl flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-green-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rahul@example.com"
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Inquiry Category *</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 bg-white"
                >
                  <option value="GENERAL">General Inquiry / Feedback</option>
                  <option value="PRICE_CORRECTION">Report Outdated Price or Broken Link</option>
                  <option value="AFFILIATE_DISCLOSURE">Affiliate &amp; Partnership Query</option>
                  <option value="ORDER_SUPPORT">Direct AVNIVO Order Assistance</option>
                  <option value="GRIEVANCE">Consumer Grievance</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Subject *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief subject of your inquiry"
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Your Message *</label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Please describe your question or issue in detail..."
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-dark text-white font-bold py-3.5 px-8 rounded-xl transition-all shadow-md text-xs sm:text-sm disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? "Submitting..." : "Send Message"}</span>
            </button>
          </form>
        </div>

        {/* Channels & Info Side */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-surface rounded-3xl p-6 sm:p-8 border border-gray-200/80 space-y-5">
            <h3 className="font-bold text-base text-primary font-display">
              Official Communication Channels
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-secondary shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-primary block">Official Support Email</span>
                  <a href="mailto:support@avnivo.com" className="text-secondary font-medium hover:underline">
                    support@avnivo.com
                  </a>
                  <span className="text-gray-400 block text-[11px] mt-0.5">Response within 24–48 business hours</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-secondary shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-primary block">Helpline / WhatsApp Inquiries</span>
                  <span className="text-gray-600 block">
                    [Phone: Available upon inquiry / Editable Business Phone Placeholder]
                  </span>
                  <span className="text-gray-400 block text-[11px] mt-0.5">Monday to Saturday: 10:00 AM – 6:00 PM IST</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-secondary shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-primary block">Operating Location</span>
                  <span className="text-gray-600 leading-relaxed block">
                    [Varanasi, Uttar Pradesh, India - Business Address Placeholder]
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick FAQs */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-primary font-display">
              Quick Answers
            </h3>

            <div className="space-y-3.5 text-xs">
              <div>
                <h4 className="font-bold text-primary">How do I track an order bought via Amazon?</h4>
                <p className="text-gray-500 mt-0.5 leading-relaxed">
                  When you purchase through an external retailer link on AVNIVO, your order is executed on that merchant&apos;s site. Please log into your Amazon or Flipkart account under <em>&quot;Your Orders&quot;</em> to view live courier tracking.
                </p>
              </div>

              <div className="pt-2.5 border-t border-gray-100">
                <h4 className="font-bold text-primary">How do I track an order placed directly on AVNIVO?</h4>
                <p className="text-gray-500 mt-0.5 leading-relaxed">
                  For items ordered directly through our Cash on Delivery (COD) checkout, you will receive confirmation and dispatch updates via your provided mobile number / WhatsApp.
                </p>
              </div>

              <div className="pt-2.5 border-t border-gray-100">
                <h4 className="font-bold text-primary">Does AVNIVO charge extra fees for comparison?</h4>
                <p className="text-gray-500 mt-0.5 leading-relaxed">
                  No. AVNIVO is completely free for shoppers. We earn referral commissions directly from merchant partner programs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
