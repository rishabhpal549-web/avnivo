"use client";

import React, { useEffect, useState } from "react";
import {
  TicketPercent,
  Plus,
  Trash2,
  Edit3,
  Copy,
  Check,
  RefreshCw,
  X,
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Sparkles,
  Tag,
  Power,
  Info,
} from "lucide-react";
import { formatINR } from "@/lib/utils";

interface CouponItem {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  offerCategory: "COUPON" | "BANK_CARD" | "UPI_OFFER" | "SPECIAL_TOKEN";
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  maxDiscount?: number | null;
  minOrderAmount: number;
  applicableProductId?: string | null;
  paymentMethodFilter: "ALL" | "UPI" | "COD" | "CARD";
  isActive: boolean;
  usageLimit?: number | null;
  usedCount: number;
  expiresAt?: string | null;
  createdAt: string;
}

interface ProductSummary {
  id: string;
  name: string;
  indicativePrice: number;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState("");

  // Form fields
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [offerCategory, setOfferCategory] = useState<CouponItem["offerCategory"]>("COUPON");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FIXED">("FIXED");
  const [discountValue, setDiscountValue] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [applicableProductId, setApplicableProductId] = useState("");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<CouponItem["paymentMethodFilter"]>("ALL");
  const [usageLimit, setUsageLimit] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchCoupons = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/coupons");
      const data = await res.json();
      if (res.ok) {
        setCoupons(data.coupons || []);
        setProducts(data.products || []);
      } else {
        setError(data.error || "Failed to load coupons & offers.");
      }
    } catch {
      setError("Network error loading coupons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const resetForm = () => {
    setIsEditing(false);
    setEditId("");
    setCode("");
    setTitle("");
    setDescription("");
    setOfferCategory("COUPON");
    setDiscountType("FIXED");
    setDiscountValue("");
    setMaxDiscount("");
    setMinOrderAmount("0");
    setApplicableProductId("");
    setPaymentMethodFilter("ALL");
    setUsageLimit("");
    setExpiresAt("");
    setIsActive(true);
    setFormError("");
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openTemplateModal = (template: "TOKEN" | "UPI" | "CARD") => {
    resetForm();
    if (template === "TOKEN") {
      setCode("WELCOME10");
      setTitle("Welcome Token Offer");
      setDescription("Flat 10% instant discount on your AVNIVO direct order.");
      setOfferCategory("SPECIAL_TOKEN");
      setDiscountType("PERCENT");
      setDiscountValue("10");
      setMaxDiscount("200");
      setMinOrderAmount("299");
      setPaymentMethodFilter("ALL");
    } else if (template === "UPI") {
      setCode("UPI50");
      setTitle("UPI Instant Cashback");
      setDescription("Save ₹50 extra when you pay via GPay, PhonePe, or Paytm UPI.");
      setOfferCategory("UPI_OFFER");
      setDiscountType("FIXED");
      setDiscountValue("50");
      setMinOrderAmount("399");
      setPaymentMethodFilter("UPI");
    } else if (template === "CARD") {
      setCode("CARD150");
      setTitle("Bank / Credit Card Offer");
      setDescription("Flat ₹150 instant discount on Credit/Debit Card orders above ₹999.");
      setOfferCategory("BANK_CARD");
      setDiscountType("FIXED");
      setDiscountValue("150");
      setMinOrderAmount("999");
      setPaymentMethodFilter("CARD");
    }
    setShowModal(true);
  };

  const openEditModal = (c: CouponItem) => {
    setIsEditing(true);
    setEditId(c.id);
    setCode(c.code);
    setTitle(c.title);
    setDescription(c.description || "");
    setOfferCategory(c.offerCategory || "COUPON");
    setDiscountType(c.discountType || "FIXED");
    setDiscountValue(String(c.discountValue));
    setMaxDiscount(c.maxDiscount ? String(c.maxDiscount) : "");
    setMinOrderAmount(String(c.minOrderAmount || 0));
    setApplicableProductId(c.applicableProductId || "");
    setPaymentMethodFilter(c.paymentMethodFilter || "ALL");
    setUsageLimit(c.usageLimit ? String(c.usageLimit) : "");
    setExpiresAt(c.expiresAt ? new Date(c.expiresAt).toISOString().split("T")[0] : "");
    setIsActive(Boolean(c.isActive));
    setFormError("");
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!code.trim() || !title.trim() || !discountValue) {
      setFormError("Offer Code, Title, and Discount Value are required.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        id: isEditing ? editId : undefined,
        code: code.trim().toUpperCase(),
        title: title.trim(),
        description: description.trim() || null,
        offerCategory,
        discountType,
        discountValue: Number(discountValue),
        maxDiscount: discountType === "PERCENT" && maxDiscount ? Number(maxDiscount) : null,
        minOrderAmount: Number(minOrderAmount) || 0,
        applicableProductId: applicableProductId || null,
        paymentMethodFilter,
        usageLimit: usageLimit ? parseInt(usageLimit, 10) : null,
        expiresAt: expiresAt || null,
        isActive,
      };

      const res = await fetch("/api/admin/coupons", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to save offer.");
        return;
      }

      setShowModal(false);
      setSuccessMsg(
        isEditing
          ? `Offer "${payload.code}" updated successfully!`
          : `Offer "${payload.code}" created and is now live!`
      );
      setTimeout(() => setSuccessMsg(""), 4000);
      fetchCoupons();
    } catch {
      setFormError("Network error occurred while saving.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (c: CouponItem) => {
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
      });
      if (res.ok) {
        setCoupons((prev) =>
          prev.map((item) => (item.id === c.id ? { ...item, isActive: !c.isActive } : item))
        );
      }
    } catch {
      alert("Failed to update offer status.");
    }
  };

  const handleDelete = async (c: CouponItem) => {
    if (!confirm(`Delete offer code "${c.code}"?`)) return;
    try {
      const res = await fetch(`/api/admin/coupons?id=${encodeURIComponent(c.id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCoupons((prev) => prev.filter((item) => item.id !== c.id));
      } else {
        alert("Failed to delete offer.");
      }
    } catch {
      alert("Error deleting offer.");
    }
  };

  const handleCopy = (txt: string) => {
    navigator.clipboard.writeText(txt);
    setCopiedCode(txt);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const getProductName = (pid?: string | null) => {
    if (!pid) return "All Store Products";
    const found = products.find((p) => p.id === pid);
    return found ? found.name : "Specific Product";
  };

  const activeCount = coupons.filter((c) => c.isActive).length;
  const totalUsed = coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-display flex items-center gap-2">
            <TicketPercent className="w-6 h-6 text-secondary" />
            <span>Coupons, Token Codes &amp; Payment Offers</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Create product-wise tokens, promo coupons, UPI instant discounts, and Credit/Bank card offers for AVNIVO Direct Checkout.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={fetchCoupons}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary-dark text-white rounded-xl text-xs font-bold shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Offer</span>
          </button>
        </div>
      </div>

      {/* 1-Click Quick Templates */}
      <div className="bg-gradient-to-r from-blue-50 via-white to-amber-50 border border-blue-100 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-bold text-primary flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-secondary" />
            <span>Quick-Create Offer Templates (1 Click):</span>
          </span>
          <span className="text-[11px] text-gray-500">
            Click any template to customize &amp; launch immediately
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => openTemplateModal("TOKEN")}
            className="flex items-center gap-3 p-3 bg-white border border-gray-200 hover:border-secondary rounded-xl text-left transition-all shadow-sm group"
          >
            <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Tag className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-primary group-hover:text-secondary">
                Token / Coupon (10% OFF)
              </p>
              <p className="text-[10px] text-gray-500">Code: WELCOME10 • All payments</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => openTemplateModal("UPI")}
            className="flex items-center gap-3 p-3 bg-white border border-gray-200 hover:border-secondary rounded-xl text-left transition-all shadow-sm group"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-primary group-hover:text-secondary">
                UPI Cashback Offer (₹50 OFF)
              </p>
              <p className="text-[10px] text-gray-500">Code: UPI50 • UPI payments only</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => openTemplateModal("CARD")}
            className="flex items-center gap-3 p-3 bg-white border border-gray-200 hover:border-secondary rounded-xl text-left transition-all shadow-sm group"
          >
            <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-primary group-hover:text-secondary">
                Credit / Bank Card Offer (₹150 OFF)
              </p>
              <p className="text-[10px] text-gray-500">Code: CARD150 • Card / Gateway mode</p>
            </div>
          </button>
        </div>
      </div>

      {/* Info Notice about Card Offers */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Note on Credit/Debit Card Offers:</strong> Coupons, Token Codes, and UPI discounts work immediately inside AVNIVO Direct Checkout. For live automated Credit/Debit Card verification at checkout, enter your <strong>Razorpay Key ID</strong> in{" "}
          <a href="/admin/settings" className="underline font-bold text-secondary">
            Website Settings
          </a>
          .
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Total Offers</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{coupons.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[11px] font-bold text-emerald-600 uppercase">Active Live Offers</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{activeCount}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[11px] font-bold text-blue-600 uppercase">Total Redemptions</p>
          <p className="text-2xl font-black text-blue-700 mt-1">{totalUsed}</p>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Coupons Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-surface border-b border-gray-200 text-gray-500 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">Code &amp; Title</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Applies To</th>
                <th className="py-3 px-4">Payment Mode</th>
                <th className="py-3 px-4">Usage</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    Loading offers...
                  </td>
                </tr>
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400 space-y-2">
                    <TicketPercent className="w-10 h-10 text-gray-300 mx-auto" />
                    <p className="font-semibold text-gray-500">No coupon or token offers created yet.</p>
                    <p className="text-[11px]">
                      Click <strong>&ldquo;Create New Offer&rdquo;</strong> or pick a Quick Template above.
                    </p>
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-surface/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-primary bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-lg">
                          {c.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(c.code)}
                          className="text-gray-400 hover:text-secondary p-1"
                          title="Copy Code"
                        >
                          {copiedCode === c.code ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="font-bold text-slate-800 mt-1">{c.title}</div>
                      {c.description && (
                        <div className="text-[10px] text-gray-400 line-clamp-1 max-w-xs">
                          {c.description}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-black text-emerald-700 text-sm">
                        {c.discountType === "FIXED"
                          ? `${formatINR(c.discountValue)} OFF`
                          : `${c.discountValue}% OFF`}
                      </span>
                      {c.maxDiscount && c.discountType === "PERCENT" && (
                        <div className="text-[10px] text-gray-400">
                          Up to {formatINR(c.maxDiscount)}
                        </div>
                      )}
                      {c.minOrderAmount > 0 && (
                        <div className="text-[10px] text-gray-500">
                          Min order: {formatINR(c.minOrderAmount)}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 max-w-[180px]">
                      <span className="text-[11px] font-semibold text-primary line-clamp-2">
                        {getProductName(c.applicableProductId)}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {c.paymentMethodFilter === "ALL"
                          ? "All Modes"
                          : c.paymentMethodFilter === "UPI"
                          ? "UPI Only"
                          : c.paymentMethodFilter === "CARD"
                          ? "Credit/Debit Card"
                          : "Cash on Delivery"}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-semibold text-slate-700">
                      {c.usedCount}
                      {c.usageLimit ? ` / ${c.usageLimit}` : " uses"}
                    </td>

                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(c)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                          c.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            : "bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200"
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        <span>{c.isActive ? "Active" : "Paused"}</span>
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(c)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-secondary hover:bg-blue-50"
                          title="Edit Offer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(c)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"
                          title="Delete Offer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl my-8 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-5 right-5 p-2 text-gray-400 hover:text-charcoal rounded-full hover:bg-surface"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
                <TicketPercent className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-primary font-display">
                  {isEditing ? "Edit Offer / Token" : "Create Coupon, Token or Card Offer"}
                </h3>
                <p className="text-xs text-gray-400">
                  Shows automatically on Product Pages &amp; Checkout
                </p>
              </div>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                    Coupon / Token Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. AVNIVO50 or TOKEN100"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 font-mono font-bold uppercase focus:border-secondary outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                    Offer Category
                  </label>
                  <select
                    value={offerCategory}
                    onChange={(e) => setOfferCategory(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-secondary outline-none"
                  >
                    <option value="COUPON">Promo Coupon</option>
                    <option value="SPECIAL_TOKEN">Special Token Code</option>
                    <option value="UPI_OFFER">UPI / Wallet Cashback</option>
                    <option value="BANK_CARD">Credit / Debit Bank Offer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                  Offer Headline (Shown to Customers) *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Bank Offer: ₹150 Instant Discount on Credit Card"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-secondary outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                  Offer Details / Terms
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Applicable on orders above ₹499. Instant discount at checkout."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-secondary outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                    Discount Type
                  </label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-secondary outline-none"
                  >
                    <option value="FIXED">Flat ₹ Off</option>
                    <option value="PERCENT">Percentage (%) Off</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                    {discountType === "FIXED" ? "Discount Amount (₹) *" : "Discount % *"}
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    placeholder={discountType === "FIXED" ? "100" : "15"}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-secondary outline-none"
                  />
                </div>

                {discountType === "PERCENT" ? (
                  <div>
                    <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                      Max Discount Cap (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={maxDiscount}
                      onChange={(e) => setMaxDiscount(e.target.value)}
                      placeholder="e.g. 250"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-secondary outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                      Min Order Value (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={minOrderAmount}
                      onChange={(e) => setMinOrderAmount(e.target.value)}
                      placeholder="0"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-secondary outline-none"
                    />
                  </div>
                )}
              </div>

              {discountType === "PERCENT" && (
                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                    Minimum Order Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(e.target.value)}
                    placeholder="0"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-secondary outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                    Apply to Product
                  </label>
                  <select
                    value={applicableProductId}
                    onChange={(e) => setApplicableProductId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-secondary outline-none"
                  >
                    <option value="">All Store Products</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (₹{p.indicativePrice})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                    Payment Condition
                  </label>
                  <select
                    value={paymentMethodFilter}
                    onChange={(e) => setPaymentMethodFilter(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-secondary outline-none"
                  >
                    <option value="ALL">All Payment Methods</option>
                    <option value="UPI">UPI Only (GPay / PhonePe / Paytm)</option>
                    <option value="CARD">Credit / Debit Card Only</option>
                    <option value="COD">Cash on Delivery Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                    Usage Limit (Optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value)}
                    placeholder="Unlimited if blank"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-secondary outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[11px] mb-1">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-secondary outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer font-semibold text-primary">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded text-secondary"
                />
                <span>Activate this offer immediately</span>
              </label>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 font-semibold text-gray-600 hover:bg-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-secondary hover:bg-secondary-dark text-white font-bold shadow-md disabled:opacity-50"
                >
                  {submitting ? "Saving..." : isEditing ? "Update Offer" : "Save & Launch Offer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
