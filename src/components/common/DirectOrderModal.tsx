"use client";

import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import {
  X,
  ShoppingBag,
  CheckCircle2,
  Truck,
  ShieldCheck,
  CreditCard,
  Banknote,
  Send,
  Loader2,
  MapPin,
  Phone,
  User,
  TicketPercent,
  Smartphone,
  Check,
  CalendarClock,
  Copy,
  QrCode,
  ExternalLink,
  Lock,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import {
  isProductEmiEligible,
  getEmiPlansForAmount,
  calculateEmiPlan,
} from "@/lib/emi";

interface DirectOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: string;
    name: string;
    indicativePrice: number;
    originalPrice?: number;
    images?: string[];
    stockQuantity?: number;
    sizes?: string[];
    colors?: string[];
    codAvailable?: boolean;
    emiEnabled?: boolean;
    noCostEmi?: boolean;
    emiInterestRate?: number;
  };
  initialQuantity?: number;
  initialSize?: string;
  initialColor?: string;
  activeCoupons?: any[];
  preselectedCouponCode?: string;
  preselectedPaymentMethod?: "COD" | "UPI" | "CARD" | "EMI" | "";
  preselectedEmiTenure?: number;
}

interface PaymentConfig {
  upiEnabled: boolean;
  merchantUpiId: string;
  merchantUpiIdSecondary: string;
  merchantUpiName: string;
  razorpayEnabled: boolean;
  razorpayKeyId: string;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if ((window as any).Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function DirectOrderModal({
  isOpen,
  onClose,
  product,
  initialQuantity = 1,
  initialSize = "",
  initialColor = "",
  activeCoupons = [],
  preselectedCouponCode = "",
  preselectedPaymentMethod = "",
  preselectedEmiTenure = 6,
}: DirectOrderModalProps) {
  const sizes = Array.isArray(product.sizes) ? product.sizes : [];
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const maxStock =
    product.stockQuantity !== undefined && product.stockQuantity !== null
      ? Math.max(1, Number(product.stockQuantity))
      : 10;
  const codAllowed = product.codAvailable !== false;

  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({
    upiEnabled: false,
    merchantUpiId: "",
    merchantUpiIdSecondary: "",
    merchantUpiName: "AVNIVO Store",
    razorpayEnabled: false,
    razorpayKeyId: "",
  });

  const [quantity, setQuantity] = useState(initialQuantity);
  const [selectedSize, setSelectedSize] = useState(initialSize || sizes[0] || "");
  const [selectedColor, setSelectedColor] = useState(initialColor || colors[0] || "");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "UPI" | "CARD" | "EMI">(
    codAllowed ? "COD" : "UPI"
  );
  const [emiTenureMonths, setEmiTenureMonths] = useState<number>(preselectedEmiTenure || 6);
  const [notes, setNotes] = useState("");

  // Coupon / Token state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    title: string;
    discountAmount: number;
  } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");

  // Checkout step: FORM -> UPI_QR (if on-website UPI QR) -> SUCCESS
  const [checkoutStep, setCheckoutStep] = useState<"FORM" | "UPI_QR" | "SUCCESS">("FORM");
  const [pendingUpiOrder, setPendingUpiOrder] = useState<any>(null);
  const [selectedUpiSlot, setSelectedUpiSlot] = useState<"PRIMARY" | "SECONDARY">("PRIMARY");
  const [activeUpiVpa, setActiveUpiVpa] = useState<string>("");
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>("");
  const [upiDeepLink, setUpiDeepLink] = useState<string>("");
  const [utrInput, setUtrInput] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState<any>(null);

  const unitPrice = Number(product.indicativePrice) || 0;
  const subtotalAmount = unitPrice * quantity;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const totalAmount = Math.max(0, subtotalAmount - discountAmount);
  const thumbImage = product.images?.[0] || "";

  // EMI Calculations on final payable amount
  const emiEligible = isProductEmiEligible(
    totalAmount,
    product.emiEnabled,
    product.noCostEmi
  );
  const emiRate = product.emiInterestRate !== undefined ? Number(product.emiInterestRate) : 15;
  const isNoCostEmi = Boolean(product.noCostEmi);
  const emiPlans = emiEligible ? getEmiPlansForAmount(totalAmount, emiRate, isNoCostEmi) : [];
  const selectedEmiPlan = emiEligible
    ? calculateEmiPlan(totalAmount, emiTenureMonths, emiRate, isNoCostEmi)
    : null;

  const validateCouponCode = async (
    codeToTest: string,
    subAmt: number,
    pm: "COD" | "UPI" | "CARD" | "EMI"
  ) => {
    const clean = codeToTest.trim().toUpperCase();
    if (!clean) return;
    setCouponLoading(true);
    setCouponError("");
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: clean,
          productId: product.id,
          subtotalAmount: subAmt,
          paymentMethod: pm,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponError(data.error || "Invalid coupon code.");
      } else {
        setAppliedCoupon({
          code: data.coupon.code,
          title: data.coupon.title,
          discountAmount: data.discountAmount,
        });
        setCouponInput(data.coupon.code);
        setCouponError("");
      }
    } catch {
      setCouponError("Could not validate coupon code.");
    } finally {
      setCouponLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetch("/api/payments/config")
        .then((res) => res.json())
        .then((cfg) => {
          if (cfg) {
            setPaymentConfig({
              upiEnabled: Boolean(cfg.upiEnabled),
              merchantUpiId: cfg.merchantUpiId || "",
              merchantUpiIdSecondary: cfg.merchantUpiIdSecondary || "",
              merchantUpiName: cfg.merchantUpiName || "AVNIVO Store",
              razorpayEnabled: Boolean(cfg.razorpayEnabled),
              razorpayKeyId: cfg.razorpayKeyId || "",
            });
          }
        })
        .catch(() => {});

      setQuantity(Math.min(maxStock, Math.max(1, initialQuantity)));
      setSelectedSize(initialSize || sizes[0] || "");
      setSelectedColor(initialColor || colors[0] || "");
      setError("");
      setOrderSuccess(null);
      setPendingUpiOrder(null);
      setCheckoutStep("FORM");
      setUtrInput("");

      if (
        preselectedPaymentMethod === "EMI" &&
        isProductEmiEligible(unitPrice * initialQuantity, product.emiEnabled, product.noCostEmi)
      ) {
        setPaymentMethod("EMI");
        setEmiTenureMonths(preselectedEmiTenure || 6);
      } else if (!preselectedCouponCode) {
        setPaymentMethod(codAllowed ? "COD" : "UPI");
      }

      if (preselectedCouponCode) {
        const matched = activeCoupons.find(
          (c: any) => c.code?.toUpperCase() === preselectedCouponCode.toUpperCase()
        );
        const targetPm: "COD" | "UPI" | "CARD" | "EMI" =
          matched?.paymentMethodFilter === "UPI"
            ? "UPI"
            : matched?.paymentMethodFilter === "CARD"
            ? "CARD"
            : preselectedPaymentMethod === "EMI"
            ? "EMI"
            : codAllowed
            ? "COD"
            : "UPI";
        setPaymentMethod(targetPm);
        setCouponInput(preselectedCouponCode);
        validateCouponCode(preselectedCouponCode, unitPrice * initialQuantity, targetPm);
      } else {
        setCouponInput("");
        setAppliedCoupon(null);
        setCouponError("");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Re-evaluate coupon when quantity or payment method changes
  useEffect(() => {
    if (isOpen && appliedCoupon?.code) {
      validateCouponCode(appliedCoupon.code, subtotalAmount, paymentMethod);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quantity, paymentMethod]);

  if (!isOpen) return null;

  const generateUpiQrForVpa = async (createdOrder: any, vpa: string) => {
    const cleanVpa = vpa.trim();
    const payeeVpa = encodeURIComponent(cleanVpa);
    const payeeName = encodeURIComponent(paymentConfig.merchantUpiName || "AVNIVO Store");
    const amt = Number(createdOrder.totalAmount).toFixed(2);
    const note = encodeURIComponent(`AVNIVO Order ${createdOrder.orderNumber}`);
    const link = `upi://pay?pa=${payeeVpa}&pn=${payeeName}&am=${amt}&tn=${note}&cu=INR`;

    setActiveUpiVpa(cleanVpa);
    setUpiDeepLink(link);
    try {
      const qrUrl = await QRCode.toDataURL(link, { width: 220, margin: 2 });
      setUpiQrDataUrl(qrUrl);
    } catch {
      setUpiQrDataUrl("");
    }
  };

  const startOnWebsiteUpiQr = async (createdOrder: any) => {
    const defaultSlot = paymentConfig.merchantUpiId ? "PRIMARY" : "SECONDARY";
    const initialVpa = paymentConfig.merchantUpiId || paymentConfig.merchantUpiIdSecondary;
    setSelectedUpiSlot(defaultSlot);
    await generateUpiQrForVpa(createdOrder, initialVpa);
    setPendingUpiOrder(createdOrder);
    setCheckoutStep("UPI_QR");
  };

  const startRazorpayCheckout = async (createdOrder: any) => {
    const loaded = await loadRazorpayScript();
    if (!loaded || !(window as any).Razorpay) {
      throw new Error("Could not load Razorpay payment window. Please check your internet connection.");
    }

    const rzpOrderRes = await fetch("/api/payments/razorpay/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: createdOrder.id }),
    });
    const rzpOrderData = await rzpOrderRes.json();
    if (!rzpOrderRes.ok) {
      throw new Error(rzpOrderData.error || "Failed to initiate Razorpay payment.");
    }

    return new Promise<void>((resolve, reject) => {
      const options = {
        key: rzpOrderData.keyId,
        amount: rzpOrderData.amountPaise,
        currency: rzpOrderData.currency || "INR",
        name: paymentConfig.merchantUpiName || "AVNIVO Store",
        description: `Order #${createdOrder.orderNumber} - ${createdOrder.productName}`,
        order_id: rzpOrderData.razorpayOrderId,
        prefill: {
          name: createdOrder.customerName,
          contact: createdOrder.customerPhone,
          email: customerEmail.trim() || undefined,
        },
        theme: {
          color: "#0f172a",
        },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: createdOrder.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              reject(new Error(verifyData.error || "Payment verification failed."));
              return;
            }
            setOrderSuccess({
              ...createdOrder,
              paymentStatus: "PAID",
              paymentReference: verifyData.paymentReference,
            });
            setCheckoutStep("SUCCESS");
            resolve();
          } catch (err: any) {
            reject(err);
          }
        },
        modal: {
          ondismiss: () => {
            reject(new Error("Payment popup was closed before completing payment. Your order ID is saved as pending."));
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit mobile number for order verification.");
      return;
    }
    if (!customerAddress.trim()) {
      setError("Please enter complete delivery address (House No, Street, Landmark).");
      return;
    }
    if (!pincode.trim() || pincode.trim().length < 6) {
      setError("Please enter a valid 6-digit delivery pincode.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          quantity,
          selectedSize: selectedSize || null,
          selectedColor: selectedColor || null,
          couponCode: appliedCoupon?.code || null,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim() || null,
          customerAddress: customerAddress.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
          paymentMethod,
          emiTenureMonths: paymentMethod === "EMI" ? emiTenureMonths : null,
          notes: notes.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to place order. Please try again.");
      }

      const createdOrder = data.order;

      // 1. If Razorpay Gateway is enabled & user chose CARD, EMI, or UPI (when UPI QR isn't overriding)
      if (
        paymentConfig.razorpayEnabled &&
        paymentConfig.razorpayKeyId &&
        (paymentMethod === "CARD" ||
          paymentMethod === "EMI" ||
          (paymentMethod === "UPI" && !paymentConfig.upiEnabled))
      ) {
        await startRazorpayCheckout(createdOrder);
        return;
      }

      // 2. If On-Website Direct UPI QR is configured & user chose UPI
      if (
        paymentConfig.upiEnabled &&
        (paymentConfig.merchantUpiId || paymentConfig.merchantUpiIdSecondary) &&
        paymentMethod === "UPI"
      ) {
        await startOnWebsiteUpiQr(createdOrder);
        return;
      }

      // 3. COD or Order Request Confirmation
      setOrderSuccess(createdOrder);
      setCheckoutStep("SUCCESS");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingUpiOrder) return;
    setError("");
    const cleanUtr = utrInput.trim().toUpperCase();
    if (!cleanUtr || cleanUtr.length < 8) {
      setError("Please enter the 12-digit UPI Transaction ID / UTR number shown in your payment app.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/payments/upi-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: pendingUpiOrder.id,
          utrNumber: cleanUtr,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit UPI Transaction ID.");
      }
      setOrderSuccess({
        ...pendingUpiOrder,
        paymentStatus: "PAYMENT_SUBMITTED",
        paymentReference: data.paymentReference,
      });
      setCheckoutStep("SUCCESS");
    } catch (err: any) {
      setError(err.message || "Error confirming UPI payment.");
    } finally {
      setLoading(false);
    }
  };

  const getPaymentLabel = (pm: string) => {
    if (pm === "UPI") return "UPI / QR (On Website)";
    if (pm === "CARD") return "Credit / Debit Card";
    if (pm === "EMI") return "Easy Monthly EMI";
    return "Cash on Delivery";
  };

  const getWhatsAppLink = (order: any) => {
    const sizeText = order.selectedSize ? `\n📏 *Size:* ${order.selectedSize}` : "";
    const colorText = order.selectedColor ? `\n🎨 *Colour:* ${order.selectedColor}` : "";
    const couponText = order.couponCode
      ? `\n🎟️ *Coupon Applied:* ${order.couponCode} (-${formatINR(order.discountAmount || 0)})`
      : "";
    const emiText = order.isEmi
      ? `\n🗓️ *EMI Plan:* ${order.emiPlanLabel || `${order.emiTenureMonths} Months EMI`} (${formatINR(order.emiMonthlyAmount || 0)}/month)`
      : "";
    const payRefText = order.paymentReference
      ? `\n✅ *Payment Ref / UTR:* ${order.paymentReference} (${order.paymentStatus})`
      : "";
    const text = encodeURIComponent(
      `Hello AVNIVO Store! 🛍️\nI placed an order on avnivo.in!\n\n` +
        `📦 *Order ID:* ${order.orderNumber}\n` +
        `🏷️ *Product:* ${order.productName}${sizeText}${colorText}\n` +
        `🔢 *Quantity:* ${order.quantity}${couponText}${emiText}\n` +
        `💰 *Final Amount:* ${formatINR(order.totalAmount)}\n` +
        `💳 *Payment:* ${getPaymentLabel(order.paymentMethod)}${payRefText}\n` +
        `👤 *Name:* ${order.customerName}\n` +
        `📞 *Phone:* ${order.customerPhone}\n` +
        `📍 *Delivery Address:* ${order.customerAddress}, ${order.city || ""} - ${order.pincode}\n\n` +
        `Please share tracking & dispatch updates!`
    );
    return `https://wa.me/919519572366?text=${text}`;
  };

  const showUpiOnSiteBadge = paymentConfig.upiEnabled && paymentConfig.merchantUpiId;
  const showRazorpayOnSiteBadge = paymentConfig.razorpayEnabled && paymentConfig.razorpayKeyId;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary-light text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {checkoutStep === "UPI_QR" ? (
              <QrCode className="w-5 h-5 text-accent" />
            ) : (
              <ShoppingBag className="w-5 h-5 text-secondary" />
            )}
            <div>
              <h3 className="font-bold text-base leading-tight font-display">
                {checkoutStep === "SUCCESS"
                  ? "Order Confirmed! 🎉"
                  : checkoutStep === "UPI_QR"
                  ? "Complete UPI Payment on AVNIVO"
                  : "Checkout & Pay on AVNIVO"}
              </h3>
              <p className="text-[11px] text-gray-300">
                {checkoutStep === "SUCCESS"
                  ? "Your order & payment details are saved"
                  : checkoutStep === "UPI_QR"
                  ? "Scan QR or tap Pay App, then enter UTR number below"
                  : "100% Secure On-Website Payment • Fast Delivery"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STEP 3: SUCCESS SCREEN */}
        {checkoutStep === "SUCCESS" && orderSuccess ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-bold text-secondary uppercase tracking-widest">
                {orderSuccess.paymentStatus === "PAID"
                  ? "Payment Verified!"
                  : orderSuccess.paymentStatus === "PAYMENT_SUBMITTED"
                  ? "UPI Payment Submitted!"
                  : "Order Recorded!"}
              </span>
              <h4 className="text-xl font-black text-primary font-display mt-0.5">
                Order Placed Successfully!
              </h4>
              <p className="text-xs text-gray-500 mt-1">
                Order Number:{" "}
                <strong className="text-primary font-mono bg-gray-100 px-2 py-0.5 rounded">
                  {orderSuccess.orderNumber}
                </strong>
              </p>
            </div>

            <div className="bg-surface rounded-2xl p-4 text-left border border-gray-200 text-xs space-y-2">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-500">Product:</span>
                <span className="font-bold text-primary truncate max-w-[220px]">
                  {orderSuccess.productName}
                </span>
              </div>
              {(orderSuccess.selectedSize || orderSuccess.selectedColor) && (
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-gray-500">Variant:</span>
                  <span className="font-bold text-primary">
                    {[orderSuccess.selectedSize, orderSuccess.selectedColor].filter(Boolean).join(" • ")}
                  </span>
                </div>
              )}
              {orderSuccess.couponCode && (
                <div className="flex justify-between items-center border-b pb-2 text-emerald-700">
                  <span>Offer ({orderSuccess.couponCode}):</span>
                  <span className="font-bold">-{formatINR(orderSuccess.discountAmount || 0)}</span>
                </div>
              )}
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-500">Quantity &amp; Total:</span>
                <span className="font-bold text-primary">
                  {orderSuccess.quantity} pcs • {formatINR(orderSuccess.totalAmount)}
                </span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-500">Payment Mode:</span>
                <span className="font-bold text-secondary bg-blue-50 px-2 py-0.5 rounded">
                  {getPaymentLabel(orderSuccess.paymentMethod)}
                </span>
              </div>
              {orderSuccess.paymentReference && (
                <div className="flex justify-between items-center border-b pb-2 text-emerald-800 bg-emerald-50/70 px-2 py-1 rounded">
                  <span className="font-semibold">Payment Ref / UTR:</span>
                  <span className="font-mono font-black">{orderSuccess.paymentReference}</span>
                </div>
              )}
              {orderSuccess.isEmi && (
                <div className="flex justify-between items-center border-b pb-2 text-indigo-700 bg-indigo-50/70 px-2 py-1.5 rounded-lg">
                  <span className="font-semibold">Selected EMI Plan:</span>
                  <span className="font-black">
                    {formatINR(orderSuccess.emiMonthlyAmount || 0)}/mo × {orderSuccess.emiTenureMonths} mos
                  </span>
                </div>
              )}
              <div className="flex justify-between items-start pt-1">
                <span className="text-gray-500 shrink-0">Deliver To:</span>
                <span className="font-medium text-right text-gray-700 ml-4">
                  {orderSuccess.customerName}, {orderSuccess.customerAddress}, {orderSuccess.city} (
                  {orderSuccess.pincode})
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <a
                href={getWhatsAppLink(orderSuccess)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-xs sm:text-sm"
              >
                <Send className="w-4 h-4" />
                <span>Send Order Receipt to WhatsApp</span>
              </a>

              <button
                onClick={onClose}
                className="w-full py-2.5 px-4 text-xs font-semibold text-gray-500 hover:text-primary transition-colors"
              >
                Close &amp; Continue Shopping
              </button>
            </div>
          </div>
        ) : checkoutStep === "UPI_QR" && pendingUpiOrder ? (
          /* STEP 2: ON-WEBSITE DIRECT UPI QR PAYMENT SCREEN */
          <form onSubmit={handleConfirmUtr} className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-900">
                  Order #{pendingUpiOrder.orderNumber}
                </span>
                <span className="text-lg font-black text-emerald-800">
                  {formatINR(pendingUpiOrder.totalAmount)}
                </span>
              </div>

              {/* PhonePe / Google Pay Switcher if both UPI IDs configured */}
              {paymentConfig.merchantUpiId && paymentConfig.merchantUpiIdSecondary && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUpiSlot("PRIMARY");
                      generateUpiQrForVpa(pendingUpiOrder, paymentConfig.merchantUpiId);
                    }}
                    className={`py-2 px-3 rounded-xl border text-[11px] font-bold transition-all ${
                      selectedUpiSlot === "PRIMARY"
                        ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                        : "bg-white text-primary border-emerald-200 hover:border-purple-400"
                    }`}
                  >
                    PhonePe UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUpiSlot("SECONDARY");
                      generateUpiQrForVpa(pendingUpiOrder, paymentConfig.merchantUpiIdSecondary);
                    }}
                    className={`py-2 px-3 rounded-xl border text-[11px] font-bold transition-all ${
                      selectedUpiSlot === "SECONDARY"
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                        : "bg-white text-primary border-emerald-200 hover:border-blue-400"
                    }`}
                  >
                    Google Pay UPI
                  </button>
                </div>
              )}

              {upiQrDataUrl && (
                <div className="bg-white p-3 rounded-2xl inline-block border border-emerald-200 shadow-sm mx-auto">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={upiQrDataUrl}
                    alt="Scan to Pay via UPI"
                    className="w-44 h-44 mx-auto"
                  />
                  <span className="text-[10px] font-bold text-gray-500 block mt-1">
                    Scan with GPay • PhonePe • Paytm • BHIM
                  </span>
                </div>
              )}

              <div className="bg-white rounded-xl p-2.5 border border-emerald-200 flex items-center justify-between gap-2 text-xs">
                <div className="text-left min-w-0">
                  <span className="text-[10px] text-gray-400 block">
                    Pay to {selectedUpiSlot === "SECONDARY" ? "Google Pay" : "PhonePe"} UPI ID:
                  </span>
                  <strong className="font-mono text-primary truncate block">
                    {activeUpiVpa || paymentConfig.merchantUpiId}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(activeUpiVpa || paymentConfig.merchantUpiId);
                    setCopiedUpi(true);
                    setTimeout(() => setCopiedUpi(false), 1800);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[11px] flex items-center gap-1 shrink-0"
                >
                  {copiedUpi ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedUpi ? "Copied" : "Copy UPI"}</span>
                </button>
              </div>

              {upiDeepLink && (
                <a
                  href={upiDeepLink}
                  className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-sm transition-colors"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Open GPay / PhonePe / Paytm App</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {error && (
              <div className="p-3 text-xs bg-red-50 text-red-700 border border-red-200 rounded-xl">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-bold text-primary">
                Enter 12-Digit UPI Transaction ID / UTR Number *
              </label>
              <input
                type="text"
                required
                value={utrInput}
                onChange={(e) => setUtrInput(e.target.value.toUpperCase())}
                placeholder="e.g. 434219876543"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 font-mono text-sm font-bold uppercase focus:outline-none focus:ring-2 focus:ring-secondary/30"
              />
              <p className="text-[10px] text-gray-500">
                After paying ₹{pendingUpiOrder.totalAmount} in your UPI app, copy the UTR / UPI Ref No. and paste it above to confirm your order.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Payment...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Payment &amp; Complete Order</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* STEP 1: ADDRESS, PAYMENT MODE & COUPONS FORM */
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
            {/* Product Summary Card */}
            <div className="bg-surface p-3 rounded-2xl border border-gray-200 space-y-2.5">
              <div className="flex items-center gap-3">
                {thumbImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumbImage}
                    alt={product.name}
                    className="w-14 h-14 object-contain rounded-xl bg-white p-1 border border-gray-200 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-white border border-gray-200 flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-6 h-6 text-gray-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-primary truncate leading-tight">
                    {product.name}
                  </h4>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-sm font-black text-primary font-display">
                      {formatINR(unitPrice)}
                    </span>
                    {product.originalPrice && product.originalPrice > unitPrice && (
                      <span className="text-[11px] text-gray-400 line-through">
                        {formatINR(product.originalPrice)}
                      </span>
                    )}
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                      In Stock ({maxStock})
                    </span>
                  </div>
                </div>

                {/* Quantity Counter */}
                <div className="flex items-center border border-gray-300 rounded-lg bg-white overflow-hidden shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-2.5 py-1 text-sm font-bold text-gray-600 hover:bg-gray-100"
                  >
                    -
                  </button>
                  <span className="px-2 text-xs font-bold text-primary">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(maxStock, quantity + 1))}
                    className="px-2.5 py-1 text-sm font-bold text-gray-600 hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>

              {(sizes.length > 0 || colors.length > 0) && (
                <div className="pt-2 border-t border-gray-200/70 flex flex-wrap gap-3 text-[11px]">
                  {sizes.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-gray-500 font-semibold">Size:</span>
                      <select
                        value={selectedSize}
                        onChange={(e) => setSelectedSize(e.target.value)}
                        className="px-2 py-1 rounded-lg border border-gray-300 bg-white font-bold text-primary text-[11px] outline-none"
                      >
                        {sizes.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {colors.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-gray-500 font-semibold">Colour:</span>
                      <select
                        value={selectedColor}
                        onChange={(e) => setSelectedColor(e.target.value)}
                        className="px-2 py-1 rounded-lg border border-gray-300 bg-white font-bold text-primary text-[11px] outline-none"
                      >
                        {colors.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 text-xs bg-red-50 text-red-700 border border-red-200 rounded-xl">
                {error}
              </div>
            )}

            {/* 1. Customer Contact Details */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-primary uppercase tracking-wider block">
                1. Delivery &amp; Contact Details
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 block mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Sharma"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full text-xs pl-8 pr-3 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-secondary/30"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-gray-600 block mb-1">
                    10-Digit Mobile / WhatsApp *
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full text-xs pl-8 pr-3 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-secondary/30"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-600 block mb-1">
                  Complete Address (House No, Street, Colony, Landmark) *
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                  <textarea
                    rows={2}
                    placeholder="e.g. Flat 302, Green Valley Apartments, Near City Hospital"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-secondary/30 resize-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 block mb-1">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    placeholder="6 Digits"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-secondary/30"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 block mb-1">City</label>
                  <input
                    type="text"
                    placeholder="e.g. Varanasi"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-secondary/30"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 block mb-1">State</label>
                  <input
                    type="text"
                    placeholder="e.g. UP"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-secondary/30"
                  />
                </div>
              </div>
            </div>

            {/* 2. Payment Method Selector */}
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary uppercase tracking-wider block">
                  2. Pay on AVNIVO Website
                </span>
                {(showUpiOnSiteBadge || showRazorpayOnSiteBadge) && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" />
                    <span>Instant Pay Active</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {codAllowed && (
                  <label
                    onClick={() => setPaymentMethod("COD")}
                    className={`p-2.5 rounded-xl border cursor-pointer flex items-center gap-2 transition-all ${
                      paymentMethod === "COD"
                        ? "border-secondary bg-blue-50/50 ring-2 ring-secondary/20"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Banknote className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="text-[11px] font-bold text-primary">Cash on Delivery</div>
                      <div className="text-[9px] text-gray-500">Pay at doorstep</div>
                    </div>
                  </label>
                )}

                <label
                  onClick={() => setPaymentMethod("UPI")}
                  className={`p-2.5 rounded-xl border cursor-pointer flex items-center gap-2 transition-all ${
                    paymentMethod === "UPI"
                      ? "border-secondary bg-blue-50/50 ring-2 ring-secondary/20"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-secondary shrink-0" />
                  <div>
                    <div className="text-[11px] font-bold text-primary">
                      {showUpiOnSiteBadge ? "UPI QR Pay Now" : "UPI / GPay / PhonePe"}
                    </div>
                    <div className="text-[9px] text-gray-500">
                      {showUpiOnSiteBadge ? "Scan QR on website" : "Pay via UPI"}
                    </div>
                  </div>
                </label>

                <label
                  onClick={() => setPaymentMethod("CARD")}
                  className={`p-2.5 rounded-xl border cursor-pointer flex items-center gap-2 transition-all ${
                    paymentMethod === "CARD"
                      ? "border-secondary bg-blue-50/50 ring-2 ring-secondary/20"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <div className="text-[11px] font-bold text-primary">
                      {showRazorpayOnSiteBadge ? "Cards / Netbanking" : "Card / Bank"}
                    </div>
                    <div className="text-[9px] text-gray-500">
                      {showRazorpayOnSiteBadge ? "Instant Razorpay popup" : "Online Card Pay"}
                    </div>
                  </div>
                </label>

                {emiEligible && (
                  <label
                    onClick={() => setPaymentMethod("EMI")}
                    className={`p-2.5 rounded-xl border cursor-pointer flex items-center gap-2 transition-all ${
                      paymentMethod === "EMI"
                        ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <CalendarClock className="w-4 h-4 text-indigo-600 shrink-0" />
                    <div>
                      <div className="text-[11px] font-bold text-indigo-900">
                        Easy EMI {isNoCostEmi ? "(0%)" : ""}
                      </div>
                      <div className="text-[9px] text-indigo-600 font-semibold">
                        From {formatINR(emiPlans[emiPlans.length - 1]?.monthlyEmi || 0)}/mo
                      </div>
                    </div>
                  </label>
                )}
              </div>

              {/* Interactive EMI Plan & Tenure Selector */}
              {paymentMethod === "EMI" && emiEligible && (
                <div className="mt-2.5 p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5">
                      <CalendarClock className="w-4 h-4 text-indigo-600" />
                      <span>Select Monthly EMI Tenure</span>
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-indigo-700 border border-indigo-200">
                      {isNoCostEmi ? "No Cost EMI (0%)" : `${emiRate}% p.a.`}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {emiPlans.map((plan) => (
                      <button
                        key={plan.months}
                        type="button"
                        onClick={() => setEmiTenureMonths(plan.months)}
                        className={`p-2 rounded-xl border text-left transition-all ${
                          emiTenureMonths === plan.months
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-white text-primary border-gray-200 hover:border-indigo-300"
                        }`}
                      >
                        <div className="text-[11px] font-black">{formatINR(plan.monthlyEmi)}/mo</div>
                        <div
                          className={`text-[10px] ${
                            emiTenureMonths === plan.months ? "text-indigo-100" : "text-gray-500"
                          }`}
                        >
                          for {plan.months} months
                        </div>
                      </button>
                    ))}
                  </div>

                  {selectedEmiPlan && (
                    <div className="bg-white rounded-xl p-2.5 border border-indigo-100 text-[11px] space-y-1">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Monthly Installment:</span>
                        <strong className="text-indigo-700">
                          {formatINR(selectedEmiPlan.monthlyEmi)} × {selectedEmiPlan.months} mos
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Total Interest:</span>
                        <strong
                          className={
                            selectedEmiPlan.totalInterest === 0 ? "text-emerald-700" : "text-gray-700"
                          }
                        >
                          {selectedEmiPlan.totalInterest === 0
                            ? "₹0 (No Cost EMI)"
                            : formatINR(selectedEmiPlan.totalInterest)}
                        </strong>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-gray-100">
                        <span className="text-gray-600 font-semibold">Total EMI Payable:</span>
                        <strong className="text-primary">{formatINR(selectedEmiPlan.totalPayable)}</strong>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3. Coupon / Token / Bank Offer Box */}
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <span className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                <TicketPercent className="w-3.5 h-3.5 text-orange-600" />
                <span>3. Apply Coupon / Token Code</span>
              </span>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter token code (e.g. AVNIVO50)"
                  className="flex-1 px-3 py-2 rounded-xl border border-gray-300 text-xs font-mono font-bold uppercase focus:outline-none focus:border-secondary"
                />
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput("");
                      setCouponError("");
                    }}
                    className="px-3.5 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold hover:bg-red-100"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={couponLoading || !couponInput.trim()}
                    onClick={() => validateCouponCode(couponInput, subtotalAmount, paymentMethod)}
                    className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-40"
                  >
                    {couponLoading ? "..." : "Apply"}
                  </button>
                )}
              </div>

              {couponError && (
                <p className="text-[11px] text-red-600 font-semibold">{couponError}</p>
              )}

              {appliedCoupon && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Code <strong>{appliedCoupon.code}</strong> applied ({appliedCoupon.title})
                  </span>
                  <span className="font-black">-{formatINR(appliedCoupon.discountAmount)}</span>
                </div>
              )}

              {activeCoupons.length > 0 && !appliedCoupon && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeCoupons.map((c: any) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        const targetPm: "COD" | "UPI" | "CARD" | "EMI" =
                          c.paymentMethodFilter === "UPI"
                            ? "UPI"
                            : c.paymentMethodFilter === "CARD"
                            ? "CARD"
                            : paymentMethod;
                        if (targetPm !== paymentMethod) setPaymentMethod(targetPm);
                        setCouponInput(c.code);
                        validateCouponCode(c.code, subtotalAmount, targetPm);
                      }}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition-colors"
                    >
                      Tap to Apply: <span className="font-mono">{c.code}</span> (
                      {c.discountType === "FIXED"
                        ? `${formatINR(c.discountValue)} OFF`
                        : `${c.discountValue}% OFF`}
                      )
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Order Total & Pay / Place Order Button */}
            <div className="pt-3 border-t border-gray-100 space-y-2.5">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-gray-500">
                  <span>
                    Item Subtotal ({quantity} × {formatINR(unitPrice)}):
                  </span>
                  <span>{formatINR(subtotalAmount)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Offer Discount ({appliedCoupon?.code}):</span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-1 border-t border-dashed border-gray-200">
                  <span className="font-bold text-primary">Total Payable Amount:</span>
                  <span className="text-lg font-black text-primary font-display">
                    {formatINR(totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-secondary hover:bg-secondary-dark text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {paymentMethod === "UPI" && showUpiOnSiteBadge
                        ? `Pay ${formatINR(totalAmount)} via UPI QR`
                        : showRazorpayOnSiteBadge &&
                          (paymentMethod === "CARD" ||
                            paymentMethod === "EMI" ||
                            paymentMethod === "UPI")
                        ? `Pay ${formatINR(totalAmount)} Online Now`
                        : paymentMethod === "EMI" && selectedEmiPlan
                        ? `Place EMI Order (${formatINR(selectedEmiPlan.monthlyEmi)}/mo)`
                        : `Place Order (${formatINR(totalAmount)})`}
                    </span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-4 text-[10px] text-gray-400 pt-1">
                <span className="flex items-center gap-1">
                  <Truck className="w-3 h-3 text-secondary" />
                  Free Home Delivery
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-green-600" />
                  100% Genuine Guarantee
                </span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
