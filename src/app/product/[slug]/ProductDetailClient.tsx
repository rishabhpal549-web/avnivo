"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Heart,
  Scale,
  Share2,
  Check,
  Star,
  ShieldCheck,
  Clock,
  ExternalLink,
  ChevronRight,
  Info,
  ShoppingBag,
  Truck,
  RotateCcw,
  Gift,
  Play,
  BadgePercent,
  Banknote,
  Award,
  Copy,
  X,
  Lock,
  TicketPercent,
  CalendarClock,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import {
  isProductEmiEligible,
  getEmiPlansForAmount,
  getLowestMonthlyEmi,
} from "@/lib/emi";
import { shareWithFriends } from "@/lib/shareHelper";
import { MerchantComparisonTable } from "@/components/common/MerchantComparisonTable";
import { AffiliateDisclosureBanner } from "@/components/common/AffiliateDisclosureBanner";
import { ProductCard } from "@/components/common/ProductCard";
import { DirectOrderModal } from "@/components/common/DirectOrderModal";
import { useWishlist } from "@/components/common/WishlistContext";
import { useCompare } from "@/components/common/CompareContext";

interface ProductDetailClientProps {
  product: any;
  relatedProducts?: any[];
}

function getEmbedVideoUrl(url: string) {
  if (!url) return "";
  const ytMatch = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0`;
  }
  return "";
}

export function ProductDetailClient({ product, relatedProducts = [] }: ProductDetailClientProps) {
  const videoList: string[] = Array.isArray(product.videoUrls)
    ? product.videoUrls
    : product.videoUrl
    ? [product.videoUrl]
    : [];
  const [selectedImage, setSelectedImage] = useState(product.images?.[0] || "");
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"image" | "video">("image");
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isOffersModalOpen, setIsOffersModalOpen] = useState(false);
  const [isEmiModalOpen, setIsEmiModalOpen] = useState(false);

  // Amazon-style variant & quantity selection
  const sizes: string[] = Array.isArray(product.sizes) ? product.sizes : [];
  const colors: string[] = Array.isArray(product.colors) ? product.colors : [];
  const [selectedSize, setSelectedSize] = useState<string>(sizes[0] || "");
  const [selectedColor, setSelectedColor] = useState<string>(colors[0] || "");

  const stockQty: number =
    product.stockQuantity !== undefined && product.stockQuantity !== null
      ? Number(product.stockQuantity)
      : 10;
  const isOutOfStock = stockQty <= 0 || product.availability === "OUT_OF_STOCK";
  const maxBuyQty = Math.max(1, Math.min(stockQty, 10));
  const [quantity, setQuantity] = useState<number>(1);

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [preselectedCouponCode, setPreselectedCouponCode] = useState<string>("");
  const [preselectedPaymentMethod, setPreselectedPaymentMethod] = useState<"COD" | "UPI" | "CARD" | "EMI" | "">("");
  const [preselectedEmiTenure, setPreselectedEmiTenure] = useState<number>(6);

  // EMI Calculations
  const emiEligible = isProductEmiEligible(
    Number(product.indicativePrice) * quantity,
    product.emiEnabled,
    product.noCostEmi
  );
  const emiRate = product.emiInterestRate !== undefined ? Number(product.emiInterestRate) : 15;
  const isNoCostEmi = Boolean(product.noCostEmi);
  const emiPlans = emiEligible
    ? getEmiPlansForAmount(Number(product.indicativePrice) * quantity, emiRate, isNoCostEmi)
    : [];
  const lowestEmi = emiEligible
    ? getLowestMonthlyEmi(Number(product.indicativePrice) * quantity, emiRate, isNoCostEmi)
    : null;

  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isInCompare, addToCompare } = useCompare();

  const inWish = isInWishlist(product.id);
  const inComp = isInCompare(product.id);

  const lowestOffer = product.offers?.[0] || null;
  const activeCoupons: any[] = Array.isArray(product.activeCoupons) ? product.activeCoupons : [];

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleBuyWithCoupon = (code: string) => {
    setPreselectedCouponCode(code);
    setPreselectedPaymentMethod("");
    setIsOffersModalOpen(false);
    setIsOrderModalOpen(true);
  };

  const handleBuyWithEmi = (tenureMonths?: number) => {
    setPreselectedCouponCode("");
    setPreselectedPaymentMethod("EMI");
    setPreselectedEmiTenure(tenureMonths || lowestEmi?.months || 6);
    setIsEmiModalOpen(false);
    setIsOrderModalOpen(true);
  };

  const getOfferCategoryLabel = (cat: string) => {
    switch (cat) {
      case "BANK_CARD":
        return "Bank / Card Offer";
      case "UPI_OFFER":
        return "UPI Cashback";
      case "SPECIAL_TOKEN":
        return "Special Token";
      default:
        return "Promo Coupon";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-8">
      {/* 1. Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-4 sm:mb-5 flex-wrap">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/shop" className="hover:text-primary">
          Shop
        </Link>
        {product.parentCategoryName && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href={`/category/${product.parentCategorySlug}`} className="hover:text-primary">
              {product.parentCategoryName}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/category/${product.categorySlug}`} className="hover:text-primary">
          {product.categoryName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-charcoal font-semibold truncate max-w-[240px]">
          {product.name}
        </span>
      </nav>

      {/* 2. Top Section: Amazon-Style 3-Column Showcase (Gallery + Details + Buy Box) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 border border-gray-100 shadow-sm mb-10">
        {/* LEFT COLUMN (5 cols): Vertical Thumbnails + Main Media Viewer */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Photos vs Video Toggle */}
          {videoList.length > 0 && (
            <div className="w-full flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode("image")}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  viewMode === "image"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface text-gray-500 hover:text-primary border border-gray-200"
                }`}
              >
                <span>Photos ({product.images?.length || 1})</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("video")}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  viewMode === "video"
                    ? "bg-secondary text-white shadow-sm"
                    : "bg-surface text-gray-500 hover:text-secondary border border-gray-200"
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{videoList.length > 1 ? `Videos (${videoList.length})` : "Product Video"}</span>
              </button>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row gap-3 items-start">
            {/* Vertical Thumbnail Strip on Desktop / Horizontal on Mobile */}
            {((product.images && product.images.length > 1) || videoList.length > 0) && (
              <div className="flex sm:flex-col items-center gap-2 overflow-x-auto sm:overflow-y-auto max-w-full sm:max-h-[420px] py-1 shrink-0">
                {product.images &&
                  product.images.map((img: string, idx: number) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedImage(img);
                        setViewMode("image");
                      }}
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-surface p-1 border transition-all shrink-0 ${
                        viewMode === "image" && selectedImage === img
                          ? "border-secondary ring-2 ring-secondary/20"
                          : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt="" className="w-full h-full object-contain" />
                    </button>
                  ))}

                {videoList.map((_, vIdx) => (
                  <button
                    key={`vid-${vIdx}`}
                    type="button"
                    onClick={() => {
                      setSelectedVideoIndex(vIdx);
                      setViewMode("video");
                    }}
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl p-1 border transition-all shrink-0 flex flex-col items-center justify-center bg-gray-900 text-white group ${
                      viewMode === "video" && selectedVideoIndex === vIdx
                        ? "border-secondary ring-2 ring-secondary/20"
                        : "border-gray-300 hover:border-secondary"
                    }`}
                    title={`Watch Product Video ${vIdx + 1}`}
                  >
                    <Play className="w-4 h-4 fill-white group-hover:scale-110 transition-transform" />
                    <span className="text-[8px] font-bold mt-0.5">
                      {videoList.length > 1 ? `Video ${vIdx + 1}` : "Video"}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Main Photo / Video Box */}
            <div className="flex-1 w-full h-72 sm:h-[420px] bg-surface rounded-2xl p-3 sm:p-4 flex items-center justify-center border border-gray-200/70 relative overflow-hidden">
              {viewMode === "video" && videoList[selectedVideoIndex] ? (
                getEmbedVideoUrl(videoList[selectedVideoIndex]) ? (
                  <iframe
                    src={getEmbedVideoUrl(videoList[selectedVideoIndex])}
                    className="w-full h-full rounded-xl border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    key={videoList[selectedVideoIndex]}
                    src={videoList[selectedVideoIndex]}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain rounded-xl"
                  />
                )
              ) : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedImage}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain transition-all duration-300"
                  />
                  {product.discountPercent > 0 && (
                    <span className="absolute top-3 left-3 bg-red-600 text-white text-[11px] font-black px-2.5 py-1 rounded-full shadow-sm">
                      -{product.discountPercent}% OFF
                    </span>
                  )}

                  {/* Quick Floating Share & Wishlist like Amazon */}
                  <div className="absolute top-3 right-3 flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        shareWithFriends({
                          title: product.name,
                          indicativePrice: product.indicativePrice,
                          discountPercent: product.discountPercent,
                          slug: product.slug,
                        })
                      }
                      className="w-8 h-8 rounded-full bg-white/95 border border-gray-200 shadow-sm flex items-center justify-center text-gray-600 hover:text-secondary transition-colors"
                      title="Share Product"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      className={`w-8 h-8 rounded-full bg-white/95 border shadow-sm flex items-center justify-center transition-colors ${
                        inWish
                          ? "border-red-200 text-red-600"
                          : "border-gray-200 text-gray-600 hover:text-red-500"
                      }`}
                      title="Save to Wishlist"
                    >
                      <Heart className={`w-4 h-4 ${inWish ? "fill-red-500" : ""}`} />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN (4 cols): Title, Rating, Price, Offers Cards, Trust Icons, Sizes, Highlights */}
        <div className="lg:col-span-4 space-y-4">
          {/* Brand & Rating */}
          <div>
            {product.brandName ? (
              <Link
                href={`/shop?q=${encodeURIComponent(product.brandName)}`}
                className="text-xs font-bold text-secondary hover:underline inline-block mb-1"
              >
                Visit the {product.brandName} Store
              </Link>
            ) : (
              <span className="text-[11px] font-bold text-secondary uppercase tracking-widest block mb-1">
                {product.categoryName || "AVNIVO Curated"}
              </span>
            )}

            <h1 className="text-lg sm:text-xl lg:text-2xl font-black text-primary font-display leading-snug">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <div className="flex items-center gap-1 bg-amber-50 text-amber-800 px-2 py-0.5 rounded-lg border border-amber-200 text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{product.rating > 0 ? product.rating.toFixed(1) : "4.4"}</span>
              </div>
              {product.reviewCount > 0 && (
                <span className="text-gray-500 text-xs">
                  {product.reviewCount.toLocaleString()} ratings
                </span>
              )}
              <span className="text-gray-300">•</span>
              <span className="text-[11px] font-semibold text-emerald-700">Verified Listing</span>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Price Block */}
          <div>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              {product.discountPercent > 0 && (
                <span className="text-lg font-light text-red-600">
                  -{product.discountPercent}%
                </span>
              )}
              <span className="text-2xl sm:text-3xl font-black text-primary font-display">
                {formatINR(product.indicativePrice)}
              </span>
            </div>
            {product.originalPrice > product.indicativePrice && (
              <p className="text-xs text-gray-500 mt-0.5">
                M.R.P.:{" "}
                <span className="line-through">{formatINR(product.originalPrice)}</span>
              </p>
            )}
            <p className="text-[11px] text-gray-500 mt-1">Inclusive of all taxes</p>

            {/* Amazon-Style EMI Eligibility Line */}
            {emiEligible && lowestEmi && (
              <div className="mt-2.5 p-2.5 bg-indigo-50/70 border border-indigo-100 rounded-xl flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs text-primary leading-snug">
                  <strong>EMI</strong> starts at{" "}
                  <strong className="text-indigo-700">{formatINR(lowestEmi.monthlyEmi)}/mo.</strong>{" "}
                  {isNoCostEmi ? (
                    <span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-1.5 py-0.5 rounded ml-1">
                      No Cost EMI Available
                    </span>
                  ) : (
                    <span className="text-[11px] text-gray-600">Easy monthly installments</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsEmiModalOpen(true)}
                  className="text-[11px] font-bold text-secondary hover:underline inline-flex items-center gap-0.5 shrink-0"
                >
                  <span>EMI options</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Amazon-Style Offers & Token Discounts Block */}
          <div className="pt-2 border-t border-gray-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-primary flex items-center gap-1.5">
                <BadgePercent className="w-4 h-4 text-orange-600" />
                <span>Offers</span>
              </span>
              {activeCoupons.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsOffersModalOpen(true)}
                  className="text-[11px] font-bold text-secondary hover:underline flex items-center gap-0.5"
                >
                  <span>See all offers ({activeCoupons.length})</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              )}
            </div>

            {activeCoupons.length > 0 ? (
              <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                {activeCoupons.map((cpn: any) => (
                  <div
                    key={cpn.id}
                    className="min-w-[175px] max-w-[195px] bg-surface border border-gray-200 rounded-xl p-2.5 shrink-0 flex flex-col justify-between hover:border-secondary/60 transition-colors"
                  >
                    <div>
                      <span className="text-[10px] font-extrabold text-primary block">
                        {getOfferCategoryLabel(cpn.offerCategory)}
                      </span>
                      <p className="text-[11px] text-gray-600 line-clamp-2 mt-0.5 leading-snug">
                        {cpn.title} —{" "}
                        <strong className="text-emerald-700">
                          {cpn.discountType === "FIXED"
                            ? `${formatINR(cpn.discountValue)} OFF`
                            : `${cpn.discountValue}% OFF`}
                        </strong>
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-1 mt-2 pt-1.5 border-t border-gray-200/70">
                      <span className="font-mono text-[10px] font-black bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded border border-amber-300">
                        {cpn.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCoupon(cpn.code)}
                        className="text-[10px] font-bold text-secondary hover:underline flex items-center gap-0.5"
                      >
                        {copiedCode === cpn.code ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-surface border border-gray-200/80 rounded-xl p-2.5 text-[11px] text-gray-600 flex items-center justify-between gap-2">
                <span>
                  <strong className="text-primary">Direct Savings:</strong> Pay via UPI or Cash on Delivery at checkout.
                </span>
                {product.codAvailable && (
                  <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded shrink-0">
                    COD Eligible
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Amazon-Style 5-Icon Trust Strip */}
          <div className="grid grid-cols-5 gap-1.5 pt-2 border-t border-gray-100 text-center">
            <div className="flex flex-col items-center p-1.5 rounded-xl bg-surface/60">
              <Award className="w-4 h-4 text-secondary mb-1" />
              <span className="text-[9px] font-semibold text-gray-700 leading-tight">
                {product.warrantyInfo || "Warranty Policy"}
              </span>
            </div>
            <div className="flex flex-col items-center p-1.5 rounded-xl bg-surface/60">
              <RotateCcw className="w-4 h-4 text-secondary mb-1" />
              <span className="text-[9px] font-semibold text-gray-700 leading-tight">
                {product.returnPolicy || "7 Days Returnable"}
              </span>
            </div>
            <div className="flex flex-col items-center p-1.5 rounded-xl bg-surface/60">
              <Banknote className="w-4 h-4 text-emerald-600 mb-1" />
              <span className="text-[9px] font-semibold text-gray-700 leading-tight">
                {product.codAvailable ? "Pay on Delivery" : "Prepaid Order"}
              </span>
            </div>
            <div className="flex flex-col items-center p-1.5 rounded-xl bg-surface/60">
              <ShieldCheck className="w-4 h-4 text-secondary mb-1" />
              <span className="text-[9px] font-semibold text-gray-700 leading-tight">
                AVNIVO Verified
              </span>
            </div>
            <div className="flex flex-col items-center p-1.5 rounded-xl bg-surface/60">
              <Truck className="w-4 h-4 text-secondary mb-1" />
              <span className="text-[9px] font-semibold text-gray-700 leading-tight">
                {product.deliveryInfo ? "Fast Delivery" : "Free Delivery"}
              </span>
            </div>
          </div>

          {/* Size Selector (like Amazon Clothing / Shoes / Watches) */}
          {sizes.length > 0 && (
            <div className="pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-gray-600">
                  Size: <strong className="text-primary">{selectedSize}</strong>
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      selectedSize === sz
                        ? "border-secondary bg-blue-50 text-secondary ring-2 ring-secondary/20"
                        : "border-gray-200 bg-white text-charcoal hover:border-gray-400"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Selector */}
          {colors.length > 0 && (
            <div className="pt-2 border-t border-gray-100">
              <div className="text-xs text-gray-600 mb-2">
                Colour: <strong className="text-primary">{selectedColor}</strong>
              </div>
              <div className="flex flex-wrap gap-2">
                {colors.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setSelectedColor(col)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      selectedColor === col
                        ? "border-secondary bg-blue-50 text-secondary ring-2 ring-secondary/20"
                        : "border-gray-200 bg-white text-charcoal hover:border-gray-400"
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Top Highlights */}
          {product.keyFeatures && product.keyFeatures.length > 0 && (
            <div className="pt-2 border-t border-gray-100 space-y-2">
              <h4 className="text-xs font-extrabold text-primary">Top highlights</h4>
              <ul className="space-y-1.5 text-xs text-gray-600">
                {product.keyFeatures.map((feat: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (3 cols): Amazon-Style Buy Box */}
        <div className="lg:col-span-3">
          <div className="border border-gray-200 rounded-2xl p-4 sm:p-5 bg-white shadow-sm space-y-3.5 sticky top-24">
            {/* Price */}
            <div>
              <div className="text-2xl font-black text-primary font-display">
                {formatINR(product.indicativePrice)}
              </div>
              <p className="text-[11px] text-secondary font-semibold mt-1 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 shrink-0" />
                <span>{product.deliveryInfo || "FREE delivery across India"}</span>
              </p>
            </div>

            {/* Stock Quantity Status */}
            <div className="py-1">
              {isOutOfStock ? (
                <span className="text-sm font-bold text-red-600 block">
                  Currently Out of Stock
                </span>
              ) : stockQty <= 3 ? (
                <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg inline-block">
                  Only {stockQty} left in stock — order soon!
                </span>
              ) : (
                <div>
                  <span className="text-sm font-extrabold text-emerald-700 block">
                    In stock
                  </span>
                  <span className="text-[11px] text-gray-500">
                    {stockQty} units available for dispatch
                  </span>
                </div>
              )}
            </div>

            {/* Selected Variant Summary */}
            {(selectedSize || selectedColor) && (
              <div className="text-[11px] bg-surface rounded-xl px-3 py-2 border border-gray-200/70 space-y-0.5">
                {selectedSize && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Selected Size:</span>
                    <strong className="text-primary">{selectedSize}</strong>
                  </div>
                )}
                {selectedColor && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Selected Colour:</span>
                    <strong className="text-primary">{selectedColor}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Quantity Dropdown */}
            {!isOutOfStock && (
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-gray-600">Quantity:</label>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-xl border border-gray-300 bg-surface text-xs font-bold text-primary focus:outline-none focus:border-secondary"
                >
                  {Array.from({ length: maxBuyQty }, (_, i) => i + 1).map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? "unit" : "units"}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Primary CTA Buttons */}
            <div className="space-y-2 pt-1">
              {lowestOffer && lowestOffer.affiliateUrl && lowestOffer.affiliateUrl !== "#" ? (
                <>
                  <a
                    href={lowestOffer.affiliateUrl}
                    target="_blank"
                    rel="nofollow noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-500 text-primary-950 font-extrabold py-2.5 px-4 rounded-full shadow-sm transition-all text-xs"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Buy on {lowestOffer.merchantName}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {!isOutOfStock && (
                    <button
                      type="button"
                      onClick={() => {
                        setPreselectedCouponCode("");
                        setPreselectedPaymentMethod("");
                        setIsOrderModalOpen(true);
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-dark text-white font-bold py-2.5 px-4 rounded-full shadow-sm transition-all text-xs"
                    >
                      <Truck className="w-4 h-4" />
                      <span>Order Directly on AVNIVO</span>
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => {
                    setPreselectedCouponCode("");
                    setPreselectedPaymentMethod("");
                    setIsOrderModalOpen(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-500 disabled:bg-gray-200 disabled:text-gray-400 text-primary-950 font-black py-3 px-4 rounded-full shadow-sm transition-all text-xs sm:text-sm"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isOutOfStock ? "Out of Stock" : "Buy Now on AVNIVO"}</span>
                </button>
              )}

              {/* Buy on Easy EMI Button */}
              {emiEligible && lowestEmi && !isOutOfStock && (
                <button
                  type="button"
                  onClick={() => handleBuyWithEmi(lowestEmi.months)}
                  className="w-full py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-full shadow-sm transition-colors flex items-center justify-center gap-1.5"
                >
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>Buy on EMI ({formatINR(lowestEmi.monthlyEmi)}/mo)</span>
                </button>
              )}

              {/* Quick Apply Token Note if Coupons Exist */}
              {activeCoupons.length > 0 && !isOutOfStock && (
                <button
                  type="button"
                  onClick={() => handleBuyWithCoupon(activeCoupons[0].code)}
                  className="w-full py-2 px-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-[11px] rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <TicketPercent className="w-3.5 h-3.5" />
                  <span>Apply {activeCoupons[0].code} &amp; Buy Now</span>
                </button>
              )}
            </div>

            {/* Seller & Dispatch Rows (like Amazon) */}
            <div className="pt-2 border-t border-gray-100 space-y-1.5 text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">Ships from</span>
                <span className="font-semibold text-primary text-right">
                  {lowestOffer ? lowestOffer.merchantName : "AVNIVO Fulfillment"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">Sold by</span>
                <span className="font-semibold text-secondary text-right">
                  {product.soldBy || "AVNIVO Direct"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">Payment</span>
                <span className="font-semibold text-gray-700 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-600" />
                  {emiEligible
                    ? product.codAvailable
                      ? "COD / UPI / Card / EMI"
                      : "UPI / Card / EMI"
                    : product.codAvailable
                    ? "COD / UPI / Cards"
                    : "UPI / Online"}
                </span>
              </div>
            </div>

            {/* Secondary Wishlist / Compare / Share */}
            <div className="pt-2 border-t border-gray-100 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`py-2 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 transition-colors ${
                  inWish
                    ? "bg-red-50 text-red-600 border-red-200"
                    : "bg-surface text-charcoal border-gray-200 hover:border-gray-300"
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${inWish ? "fill-red-500" : ""}`} />
                <span>{inWish ? "Saved" : "Wish List"}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  addToCompare({
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    image: product.images[0] || "",
                    indicativePrice: product.indicativePrice,
                    categorySlug: product.categorySlug,
                  })
                }
                className={`py-2 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 transition-colors ${
                  inComp
                    ? "bg-blue-50 text-secondary border-blue-200"
                    : "bg-surface text-charcoal border-gray-200 hover:border-gray-300"
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Compare</span>
              </button>
            </div>

            {/* Share & Earn Card */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-orange-200/80 rounded-xl p-2.5 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 min-w-0">
                <Gift className="w-4 h-4 text-orange-600 shrink-0" />
                <span className="font-bold text-gray-800 truncate">Earn up to 10% Sharing</span>
              </div>
              <Link
                href="/affiliate-program"
                className="text-[10px] font-extrabold text-secondary hover:underline shrink-0"
              >
                Partner Hub →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Price Verification & Affiliate Notice */}
      <div className="mb-8 bg-blue-50/70 border border-blue-100 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-blue-900">
        <div className="flex items-start sm:items-center gap-2">
          <Info className="w-4 h-4 text-secondary shrink-0 mt-0.5 sm:mt-0" />
          <span>
            {lowestOffer
              ? `External partner links (${lowestOffer.merchantName}) open the official merchant store where their pricing & return policies apply.`
              : "Direct orders on AVNIVO include verified packaging, COD/UPI flexibility, and direct WhatsApp order support."}
          </span>
        </div>
        <span className="text-[11px] text-gray-500 flex items-center gap-1 shrink-0">
          <Clock className="w-3.5 h-3.5" />
          Updated:{" "}
          {new Date(product.priceLastUpdated || Date.now()).toLocaleDateString("en-IN", {
            dateStyle: "medium",
          })}
        </span>
      </div>

      {/* 3. Multi-Merchant Comparison Table */}
      {product.offers && product.offers.length > 0 && (
        <div className="mb-12">
          <MerchantComparisonTable offers={product.offers} productName={product.name} />
        </div>
      )}

      {/* 4. Full Specifications & Description */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
          <div>
            <h3 className="text-lg font-bold text-primary font-display mb-3">
              About this item &amp; Practical Uses
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>

          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-primary font-display mb-3">
                Product Details &amp; Technical Specifications
              </h4>
              <div className="border border-gray-100 rounded-2xl overflow-hidden divide-y divide-gray-100">
                {Object.entries(product.specifications).map(([key, val]: any, i) => (
                  <div key={i} className="grid grid-cols-3 p-3 text-xs">
                    <span className="font-semibold text-gray-500">{key}</span>
                    <span className="col-span-2 text-charcoal font-medium">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Info Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-primary font-display">
              AVNIVO Shopping Guarantee
            </h4>
            <div className="space-y-3 text-xs text-gray-600">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Verified Listings:</strong> Genuine details, transparent pricing, and clear seller &amp; merchant attribution.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <RotateCcw className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Clear Return Rules:</strong> {product.returnPolicy || "Merchant or AVNIVO direct return policies apply cleanly."}
                </span>
              </div>
            </div>
          </div>

          <AffiliateDisclosureBanner compact />
        </div>
      </div>

      {/* 5. Similar & Related Products */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="my-10">
          <h2 className="text-xl sm:text-2xl font-bold text-primary font-display mb-5">
            Similar Products in {product.categoryName}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3.5">
            {relatedProducts.map((rp: any) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}

      {/* All Offers Modal */}
      {isOffersModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setIsOffersModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-charcoal hover:bg-surface"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-black text-primary font-display flex items-center gap-2">
              <BadgePercent className="w-5 h-5 text-orange-600" />
              <span>All Available Offers &amp; Tokens</span>
            </h3>

            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto">
              {activeCoupons.map((cpn: any) => (
                <div key={cpn.id} className="p-3.5 bg-surface rounded-2xl border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-primary">
                      {getOfferCategoryLabel(cpn.offerCategory)}
                    </span>
                    <span className="font-mono text-xs font-black bg-amber-100 text-amber-900 px-2 py-0.5 rounded border border-amber-300">
                      {cpn.code}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-emerald-700">
                    {cpn.title} —{" "}
                    {cpn.discountType === "FIXED"
                      ? `${formatINR(cpn.discountValue)} OFF`
                      : `${cpn.discountValue}% OFF`}
                  </p>
                  {cpn.description && (
                    <p className="text-[11px] text-gray-600">{cpn.description}</p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-gray-400">
                      {cpn.minOrderAmount > 0
                        ? `Min order ${formatINR(cpn.minOrderAmount)}`
                        : "No minimum order"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleBuyWithCoupon(cpn.code)}
                      className="text-[11px] font-bold bg-secondary text-white px-3 py-1 rounded-lg hover:bg-secondary-dark"
                    >
                      Apply &amp; Buy
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* EMI Calculator & Tenure Plans Modal */}
      {isEmiModalOpen && emiEligible && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-4 max-h-[85vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsEmiModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-charcoal hover:bg-surface"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                {isNoCostEmi ? "No Cost EMI Eligible" : "Easy Monthly Installments"}
              </span>
              <h3 className="text-lg font-black text-primary font-display mt-1 flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-indigo-600" />
                <span>EMI Plans for {formatINR(Number(product.indicativePrice) * quantity)}</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Available via Credit Cards, Debit Card EMI, Bajaj Finserv, &amp; UPI/Card EMI Link.
              </p>
            </div>

            <div className="border border-gray-200 rounded-2xl overflow-hidden divide-y divide-gray-100">
              <div className="grid grid-cols-12 bg-surface px-3 py-2 text-[10px] font-bold uppercase text-gray-500">
                <div className="col-span-3">Plan</div>
                <div className="col-span-3">Monthly EMI</div>
                <div className="col-span-3">Total Interest</div>
                <div className="col-span-3 text-right">Select</div>
              </div>
              {emiPlans.map((plan) => (
                <div
                  key={plan.months}
                  className="grid grid-cols-12 px-3 py-3 items-center text-xs hover:bg-indigo-50/40 transition-colors"
                >
                  <div className="col-span-3">
                    <div className="font-bold text-primary">{plan.months} Months</div>
                    <div className="text-[10px] text-gray-400">
                      {plan.isNoCost ? "0% Interest" : `${plan.annualRate}% p.a.`}
                    </div>
                  </div>
                  <div className="col-span-3 font-black text-indigo-700">
                    {formatINR(plan.monthlyEmi)}/mo
                  </div>
                  <div className="col-span-3">
                    <div className="font-semibold text-gray-700">
                      {plan.totalInterest === 0 ? (
                        <span className="text-emerald-700 font-bold">₹0 (No Cost)</span>
                      ) : (
                        formatINR(plan.totalInterest)
                      )}
                    </div>
                    <div className="text-[10px] text-gray-400">
                      Total {formatINR(plan.totalPayable)}
                    </div>
                  </div>
                  <div className="col-span-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleBuyWithEmi(plan.months)}
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-sm transition-colors"
                    >
                      Choose
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-[11px] text-blue-900 leading-relaxed">
              <strong>How AVNIVO EMI Works:</strong> Select your preferred EMI tenure and place your order. Our team sends a secure Bank/Card/NBFC EMI Payment Link on your WhatsApp or Email so you can pay monthly without paying the full amount upfront.
            </div>
          </div>
        </div>
      )}

      {/* Direct Order Modal */}
      <DirectOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        product={product}
        initialQuantity={quantity}
        initialSize={selectedSize}
        initialColor={selectedColor}
        activeCoupons={activeCoupons}
        preselectedCouponCode={preselectedCouponCode}
        preselectedPaymentMethod={preselectedPaymentMethod}
        preselectedEmiTenure={preselectedEmiTenure}
      />
    </div>
  );
}
