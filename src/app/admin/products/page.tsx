"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/utils";
import { getLowestMonthlyEmi, isProductEmiEligible } from "@/lib/emi";
import { parseVideoUrls, serializeVideoUrls } from "@/lib/media";
import {
  Package,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Eye,
  EyeOff,
  Sparkles,
  Search,
  ExternalLink,
  X,
  Check,
  AlertCircle,
  Tag,
  Link2,
  RefreshCw,
  CheckCircle2,
  Copy,
  Play,
  Video,
  Film,
  Image as ImageIcon,
} from "lucide-react";

interface MerchantItem {
  id: string;
  name: string;
  slug: string;
}

interface CategoryItem {
  id: string;
  name: string;
  nameHindi?: string;
  slug: string;
}

interface OfferFormData {
  merchantId: string;
  merchantName: string;
  affiliateUrl: string;
  indicativePrice: string;
  originalPrice: string;
  deliveryInfo: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [merchants, setMerchants] = useState<MerchantItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchFilter, setSearchFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState("");

  // Form Fields
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [indicativePrice, setIndicativePrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [singleUrlInput, setSingleUrlInput] = useState("");
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [singleVideoUrlInput, setSingleVideoUrlInput] = useState("");
  const [videoUploadProgress, setVideoUploadProgress] = useState<number>(0);
  const [description, setDescription] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [availability, setAvailability] = useState("IN_STOCK"); // IN_STOCK or UNPUBLISHED
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [isBestDeal, setIsBestDeal] = useState(false);
  const [isTopPick, setIsTopPick] = useState(false);

  // Amazon-style Seller, Stock, Size & Spec Fields
  const [stockQuantity, setStockQuantity] = useState("10");
  const [sizesInput, setSizesInput] = useState("");
  const [colorsInput, setColorsInput] = useState("");
  const [customBrandName, setCustomBrandName] = useState("");
  const [warrantyInfo, setWarrantyInfo] = useState("Warranty Policy");
  const [returnPolicy, setReturnPolicy] = useState("7 Days Returnable");
  const [deliveryInfo, setDeliveryInfo] = useState("Free Delivery (3-5 Days)");
  const [soldBy, setSoldBy] = useState("AVNIVO Direct");
  const [codAvailable, setCodAvailable] = useState(true);
  const [emiEnabled, setEmiEnabled] = useState(true);
  const [noCostEmi, setNoCostEmi] = useState(false);
  const [emiInterestRate, setEmiInterestRate] = useState("15");
  const [keyFeaturesText, setKeyFeaturesText] = useState("");
  const [specRows, setSpecRows] = useState<{ key: string; value: string }[]>([
    { key: "", value: "" },
  ]);

  // Merchant Offers
  const [offers, setOffers] = useState<OfferFormData[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [videoUploadError, setVideoUploadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [pageError, setPageError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const imageUrl = imageUrls[0] || "";

  const fetchProducts = () => {
    setLoading(true);
    setPageError("");
    fetch("/api/admin/products")
      .then(async (res) => {
        const data = await res.json();
        if (res.ok && data.products) {
          setProducts(data.products);
        } else {
          setPageError(data.error || "Failed to load products");
        }
      })
      .catch(() => {
        setPageError("Connection error loading products. Please click Refresh.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();

    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.categories) {
          const flat: CategoryItem[] = [];
          data.categories.forEach((cat: any) => {
            flat.push({ id: cat.id, name: cat.name, slug: cat.slug, nameHindi: cat.nameHindi });
            if (Array.isArray(cat.children)) {
              cat.children.forEach((sub: any) => {
                flat.push({ id: sub.id, name: `↳ ${sub.name}`, slug: sub.slug, nameHindi: sub.nameHindi });
              });
            }
          });
          setCategories(flat);
        }
      })
      .catch(() => {});

    fetch("/api/merchants")
      .then((res) => res.json())
      .then((data) => {
        if (data.merchants) setMerchants(data.merchants);
      })
      .catch(() => {});
  }, []);

  const resetForm = () => {
    setIsEditing(false);
    setEditId("");
    setName("");
    setCategoryId(categories[0]?.id || "");
    setIndicativePrice("");
    setOriginalPrice("");
    setImageUrls([]);
    setSingleUrlInput("");
    setVideoUrls([]);
    setSingleVideoUrlInput("");
    setVideoUploadProgress(0);
    setDescription("");
    setShortDescription("");
    setAvailability("IN_STOCK");
    setIsFeatured(false);
    setIsTrending(false);
    setIsBestDeal(false);
    setIsTopPick(false);
    setStockQuantity("10");
    setSizesInput("");
    setColorsInput("");
    setCustomBrandName("");
    setWarrantyInfo("1 Year Brand Warranty");
    setReturnPolicy("7 Days Returnable");
    setDeliveryInfo("Free Delivery (3-5 Days)");
    setSoldBy("AVNIVO Direct");
    setCodAvailable(true);
    setEmiEnabled(true);
    setNoCostEmi(false);
    setEmiInterestRate("15");
    setKeyFeaturesText("");
    setSpecRows([{ key: "", value: "" }]);
    setFormError("");
    setUploadError("");
    setVideoUploadError("");

    // Initialize default merchant offers for Amazon, Flipkart, Meesho
    const defaultOffers: OfferFormData[] = (merchants.length > 0 ? merchants : [
      { id: "cmwo8zrh50002banpurmp9ji8", name: "Amazon India", slug: "amazon-india" },
      { id: "cmwo8zrhc0003banplxvmvqhp", name: "Flipkart", slug: "flipkart" },
      { id: "m-meesho-01", name: "Meesho", slug: "meesho" },
    ]).map((m) => ({
      merchantId: m.id,
      merchantName: m.name,
      affiliateUrl: "",
      indicativePrice: "",
      originalPrice: "",
      deliveryInfo: "Free Delivery",
    }));

    setOffers(defaultOffers);
  };

  const handleOpenAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEdit = (p: any) => {
    setIsEditing(true);
    setEditId(p.id);
    setName(p.name);
    setCategoryId(p.categoryId);
    setIndicativePrice(String(p.indicativePrice || ""));
    setOriginalPrice(String(p.originalPrice || ""));

    let imgs: string[] = [];
    try {
      const arr = JSON.parse(p.images);
      imgs = Array.isArray(arr) ? arr : [arr];
    } catch {
      imgs = p.images ? [p.images] : [];
    }
    setImageUrls(imgs.slice(0, 6));
    setSingleUrlInput("");
    setVideoUrls(parseVideoUrls(p.videoUrl));
    setSingleVideoUrlInput("");
    setVideoUploadProgress(0);
    setDescription(p.description || "");
    setShortDescription(p.shortDescription || "");
    setAvailability(p.availability || "IN_STOCK");
    setIsFeatured(Boolean(p.isFeatured));
    setIsTrending(Boolean(p.isTrending));
    setIsBestDeal(Boolean(p.isBestDeal));
    setIsTopPick(Boolean(p.isTopPick));
    setStockQuantity(p.stockQuantity !== undefined && p.stockQuantity !== null ? String(p.stockQuantity) : "10");

    let parsedSizes: string[] = [];
    try {
      const s = typeof p.sizes === "string" ? JSON.parse(p.sizes) : p.sizes;
      if (Array.isArray(s)) parsedSizes = s;
    } catch {}
    setSizesInput(parsedSizes.join(", "));

    let parsedColors: string[] = [];
    try {
      const c = typeof p.colors === "string" ? JSON.parse(p.colors) : p.colors;
      if (Array.isArray(c)) parsedColors = c;
    } catch {}
    setColorsInput(parsedColors.join(", "));

    setCustomBrandName(p.customBrandName || p.brand?.name || "");
    setWarrantyInfo(p.warrantyInfo || "1 Year Brand Warranty");
    setReturnPolicy(p.returnPolicy || "7 Days Returnable");
    setDeliveryInfo(p.deliveryInfo || "Free Delivery (3-5 Days)");
    setSoldBy(p.soldBy || "AVNIVO Direct");
    setCodAvailable(p.codAvailable !== undefined ? Boolean(p.codAvailable) : true);
    setEmiEnabled(p.emiEnabled !== undefined ? Boolean(p.emiEnabled) : true);
    setNoCostEmi(Boolean(p.noCostEmi));
    setEmiInterestRate(p.emiInterestRate !== undefined && p.emiInterestRate !== null ? String(p.emiInterestRate) : "15");

    let parsedFeats: string[] = [];
    try {
      const f = typeof p.keyFeatures === "string" ? JSON.parse(p.keyFeatures) : p.keyFeatures;
      if (Array.isArray(f)) parsedFeats = f;
    } catch {}
    setKeyFeaturesText(parsedFeats.join("\n"));

    let parsedSpecs: { key: string; value: string }[] = [];
    try {
      const sp = typeof p.specifications === "string" ? JSON.parse(p.specifications) : p.specifications;
      if (sp && typeof sp === "object" && !Array.isArray(sp)) {
        parsedSpecs = Object.entries(sp).map(([k, v]) => ({ key: k, value: String(v) }));
      }
    } catch {}
    setSpecRows(parsedSpecs.length > 0 ? parsedSpecs : [{ key: "", value: "" }]);

    setFormError("");
    setUploadError("");

    // Map existing merchant offers
    const existingOffers: OfferFormData[] = (p.merchantOffers || []).map((o: any) => ({
      merchantId: o.merchantId || o.merchant?.id,
      merchantName: o.merchant?.name || "Merchant",
      affiliateUrl: o.affiliateUrl || "",
      indicativePrice: String(o.indicativePrice || ""),
      originalPrice: String(o.originalPrice || ""),
      deliveryInfo: o.deliveryInfo || "Free Delivery",
    }));

    // If no offers exist, create rows for known merchants
    if (existingOffers.length === 0) {
      setOffers(
        merchants.map((m) => ({
          merchantId: m.id,
          merchantName: m.name,
          affiliateUrl: "",
          indicativePrice: String(p.indicativePrice || ""),
          originalPrice: String(p.originalPrice || ""),
          deliveryInfo: "Free Delivery",
        }))
      );
    } else {
      setOffers(existingOffers);
    }

    setShowModal(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadError("");

    if (imageUrls.length >= 6) {
      setUploadError("You already have 6 images (maximum limit). Remove an image to add a new one.");
      return;
    }

    const availableSlots = 6 - imageUrls.length;
    const filesToUpload = files.slice(0, availableSlots);

    setUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of filesToUpload) {
        if (file.size > 15 * 1024 * 1024) {
          setUploadError(`File ${file.name} exceeds 15 MB limit.`);
          continue;
        }

        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (res.ok && data.url) {
          uploadedUrls.push(data.url);
        } else {
          setUploadError(data.error || "Failed to upload one or more images.");
        }
      }

      if (uploadedUrls.length > 0) {
        setImageUrls((prev) => [...prev, ...uploadedUrls].slice(0, 6));
        setUploadError("");
      }
    } catch {
      setUploadError("Network error while uploading image. Please try again.");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleAddImageUrl = () => {
    const url = singleUrlInput.trim();
    if (!url) return;

    if (imageUrls.length >= 6) {
      setUploadError("Maximum 6 images allowed per product.");
      return;
    }

    setImageUrls((prev) => [...prev, url].slice(0, 6));
    setSingleUrlInput("");
    setUploadError("");
  };

  const handleRemoveImage = (index: number) => {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSetCoverImage = (index: number) => {
    if (index === 0) return;
    setImageUrls((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      return [item, ...copy];
    });
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setVideoUploadError("");

    if (videoUrls.length >= 2) {
      setVideoUploadError("Maximum 2 videos allowed per product. Remove a video to add a new one.");
      return;
    }

    const availableSlots = 2 - videoUrls.length;
    const filesToUpload = files.slice(0, availableSlots);

    setUploadingVideo(true);
    setVideoUploadProgress(0);

    try {
      const uploaded: string[] = [];

      for (let i = 0; i < filesToUpload.length; i++) {
        const file = filesToUpload[i];
        if (file.size > 50 * 1024 * 1024) {
          setVideoUploadError(`Video "${file.name}" (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds 50 MB limit.`);
          continue;
        }

        // Step 1: Ask server for authenticated direct-to-Supabase Storage upload config (bypasses Vercel 4.5MB API limit)
        const initRes = await fetch(
          `/api/upload?filename=${encodeURIComponent(file.name)}&type=${encodeURIComponent(file.type || "video/mp4")}`
        );
        const initData = await initRes.json();

        if (!initRes.ok || !initData.uploadUrl) {
          setVideoUploadError(initData.error || "Could not initialize cloud video upload.");
          continue;
        }

        // Step 2: Upload video directly from browser to Supabase Storage with real-time progress
        const uploadedUrl = await new Promise<string>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open("POST", initData.uploadUrl, true);
          xhr.setRequestHeader("apikey", initData.supabaseKey);
          xhr.setRequestHeader("Authorization", `Bearer ${initData.supabaseKey}`);
          xhr.setRequestHeader("Content-Type", initData.contentType || file.type || "video/mp4");
          xhr.setRequestHeader("x-upsert", "true");

          xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable) {
              const pct = Math.round(((i + ev.loaded / ev.total) / filesToUpload.length) * 100);
              setVideoUploadProgress(pct);
            }
          };

          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve(initData.publicUrl);
            } else {
              let msg = xhr.statusText || "Upload failed";
              try {
                const parsed = JSON.parse(xhr.responseText);
                msg = parsed.message || parsed.error || msg;
              } catch {}
              reject(new Error(`Storage error (${xhr.status}): ${msg}`));
            }
          };

          xhr.onerror = () => reject(new Error("Network error while uploading video."));
          xhr.send(file);
        });

        uploaded.push(uploadedUrl);
      }

      if (uploaded.length > 0) {
        setVideoUrls((prev) => [...prev, ...uploaded].slice(0, 2));
        setVideoUploadError("");
      }
    } catch (err: any) {
      setVideoUploadError(err?.message || "Failed to upload video. Please try again.");
    } finally {
      setUploadingVideo(false);
      setVideoUploadProgress(0);
      if (videoInputRef.current) {
        videoInputRef.current.value = "";
      }
    }
  };

  const handleAddVideoUrl = () => {
    const url = singleVideoUrlInput.trim();
    if (!url) return;
    if (videoUrls.length >= 2) {
      setVideoUploadError("Maximum 2 videos allowed per product.");
      return;
    }
    setVideoUrls((prev) => [...prev, url].slice(0, 2));
    setSingleVideoUrlInput("");
    setVideoUploadError("");
  };

  const handleRemoveVideo = (idx: number) => {
    setVideoUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSetPrimaryVideo = (idx: number) => {
    if (idx === 0) return;
    setVideoUrls((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      return [item, ...copy];
    });
  };

  const handleTogglePublish = async (p: any) => {
    const newStatus = p.availability === "UNPUBLISHED" ? "IN_STOCK" : "UNPUBLISHED";
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availability: newStatus }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((item) => (item.id === p.id ? { ...item, availability: newStatus } : item))
        );
      }
    } catch {
      alert("Failed to update status.");
    }
  };

  const handleToggleFeatured = async (p: any) => {
    const newFeatured = !p.isFeatured;
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: newFeatured }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((item) => (item.id === p.id ? { ...item, isFeatured: newFeatured } : item))
        );
      }
    } catch {
      alert("Failed to update featured flag.");
    }
  };

  const handleDelete = async (id: string, prodName: string) => {
    if (!confirm(`Are you sure you want to delete "${prodName}"?`)) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      } else {
        alert("Failed to delete product.");
      }
    } catch {
      alert("Failed to delete product.");
    }
  };

  const handleDuplicateProduct = async (p: any) => {
    try {
      const duplicatedData = {
        name: `${p.name} (Copy)`,
        slug: `${p.slug}-copy-${Date.now().toString().slice(-4)}`,
        categoryId: p.categoryId,
        brandId: p.brandId,
        indicativePrice: p.indicativePrice,
        originalPrice: p.originalPrice || p.indicativePrice,
        imageUrl: p.imageUrl || (p.images && p.images[0]) || "",
        shortDescription: p.shortDescription || "",
        description: p.description || p.name,
        availability: "UNPUBLISHED",
        isFeatured: false,
        isTrending: false,
        isBestDeal: false,
        isTopPick: false,
        offers: (p.merchantOffers || []).map((o: any) => ({
          merchantId: o.merchantId || o.merchant?.id,
          affiliateUrl: o.affiliateUrl || "",
          indicativePrice: o.indicativePrice || p.indicativePrice,
          originalPrice: o.originalPrice || p.originalPrice,
          deliveryInfo: o.deliveryInfo || "Free Delivery",
        })),
      };

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(duplicatedData),
      });

      if (res.ok) {
        setSuccessMessage(`Product "${p.name}" duplicated as unpublished draft!`);
        setTimeout(() => setSuccessMessage(""), 4000);
        fetchProducts();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to duplicate product.");
      }
    } catch {
      alert("Network error while duplicating product.");
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !categoryId || !indicativePrice) {
      setFormError("Product name, category, and indicative price are required.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    const validOffers = offers.filter(
      (o) => o.affiliateUrl && o.affiliateUrl.trim().length > 0 && o.indicativePrice
    );

    const finalImages =
      imageUrls.length > 0
        ? imageUrls
        : singleUrlInput.trim()
        ? [singleUrlInput.trim()]
        : ["https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=600&auto=format&fit=crop&q=80"];

    const parsedSizes = sizesInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedColors = colorsInput
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    const parsedKeyFeatures = keyFeaturesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const parsedSpecs: Record<string, string> = {};
    specRows.forEach((row) => {
      if (row.key.trim() && row.value.trim()) {
        parsedSpecs[row.key.trim()] = row.value.trim();
      }
    });

    const finalVideoList =
      videoUrls.length > 0
        ? videoUrls
        : singleVideoUrlInput.trim()
        ? [singleVideoUrlInput.trim()]
        : [];

    const payload = {
      name,
      categoryId,
      customBrandName: customBrandName.trim() || null,
      indicativePrice: parseFloat(indicativePrice),
      originalPrice: originalPrice ? parseFloat(originalPrice) : parseFloat(indicativePrice),
      images: finalImages,
      videoUrl: serializeVideoUrls(finalVideoList),
      description: description || name,
      shortDescription,
      stockQuantity: parseInt(stockQuantity, 10) >= 0 ? parseInt(stockQuantity, 10) : 10,
      sizes: parsedSizes,
      colors: parsedColors,
      warrantyInfo: warrantyInfo.trim() || null,
      returnPolicy: returnPolicy.trim() || null,
      deliveryInfo: deliveryInfo.trim() || null,
      soldBy: soldBy.trim() || null,
      codAvailable,
      emiEnabled,
      noCostEmi,
      emiInterestRate: parseFloat(emiInterestRate) >= 0 ? parseFloat(emiInterestRate) : 15,
      keyFeatures: parsedKeyFeatures,
      specifications: parsedSpecs,
      availability,
      isFeatured,
      isTrending,
      isBestDeal,
      isTopPick,
      offers: validOffers,
    };

    try {
      const url = isEditing ? `/api/admin/products/${editId}` : "/api/admin/products";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setShowModal(false);
        setSuccessMessage(
          isEditing
            ? `Product "${name}" updated successfully!`
            : `Product "${name}" created successfully and is now live on the dashboard!`
        );
        fetchProducts();
      } else {
        setFormError(data.error || "Failed to save product.");
      }
    } catch {
      setFormError("Network error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      !searchFilter ||
      p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesCategory = !categoryFilter || p.categoryId === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Title & Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-primary font-display">
            Product Catalog & Multi-Merchant Manager
          </h2>
          <p className="text-xs text-gray-500">
            Add small affordable products, enter Amazon / Flipkart / Meesho affiliate links, and control visibility.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
          <Link
            href="/admin/coupons"
            className="inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold px-3 py-2.5 rounded-xl shadow-sm transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Coupons &amp; Offers</span>
          </Link>

          <button
            onClick={fetchProducts}
            disabled={loading}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-gray-50 border border-gray-200 text-charcoal text-xs font-semibold px-3 py-2.5 rounded-xl shadow-sm transition-all"
            title="Refresh product list"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-secondary ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary-dark text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-2xl text-xs text-green-700 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage("")}
            className="text-gray-400 hover:text-charcoal p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {pageError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{pageError}</span>
          </div>
          <button
            onClick={fetchProducts}
            className="px-2.5 py-1 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg font-bold text-[11px]"
          >
            Retry
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Search products by name or slug..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full sm:w-64 px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white text-charcoal focus:border-secondary outline-none"
          >
            <option value="">All Categories ({categories.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-surface border-b border-gray-200 text-gray-500 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Indicative Price</th>
                <th className="py-3 px-4">Affiliate Offers</th>
                <th className="py-3 px-4">Visibility</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    Loading products...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    No products found matching filters.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  let img = "";
                  try {
                    const arr = JSON.parse(p.images);
                    img = arr[0];
                  } catch {
                    img = p.images;
                  }

                  const isUnpublished = p.availability === "UNPUBLISHED";

                  return (
                    <tr key={p.id} className="hover:bg-surface/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {img && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={img}
                              alt=""
                              className="w-11 h-11 object-contain rounded-lg bg-surface p-1 border border-gray-100 shrink-0"
                            />
                          )}
                          <div className="max-w-xs">
                            <Link
                              href={`/product/${p.slug}`}
                              target="_blank"
                              className="font-bold text-primary hover:text-secondary line-clamp-1"
                            >
                              {p.name}
                            </Link>
                            <span className="text-[10px] text-gray-400 block truncate">
                              /{p.slug}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="bg-blue-50 text-secondary px-2 py-0.5 rounded text-[11px] font-semibold border border-blue-100">
                          {p.category?.name || "Category"}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-primary">{formatINR(p.indicativePrice)}</div>
                        {p.originalPrice > p.indicativePrice && (
                          <div className="text-[10px] text-gray-400 line-through">
                            {formatINR(p.originalPrice)}
                          </div>
                        )}
                        <div className="mt-1 flex items-center gap-1 flex-wrap">
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                              (p.stockQuantity ?? 10) <= 0
                                ? "bg-red-50 text-red-700 border border-red-200"
                                : (p.stockQuantity ?? 10) <= 3
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            }`}
                          >
                            Qty: {p.stockQuantity ?? 10}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {(p.merchantOffers || []).map((o: any, idx: number) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 bg-surface border border-gray-200 px-1.5 py-0.5 rounded text-[10px] text-gray-600"
                            >
                              <strong>{o.merchant?.name || "Merchant"}</strong>: ₹{o.indicativePrice}
                            </span>
                          ))}
                          {(!p.merchantOffers || p.merchantOffers.length === 0) && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded font-bold">
                              <AlertCircle className="w-2.5 h-2.5" />
                              <span>No Offers</span>
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleTogglePublish(p)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold transition-colors ${
                              isUnpublished
                                ? "bg-gray-100 text-gray-500 hover:bg-gray-200"
                                : "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                            }`}
                            title="Click to toggle publish status"
                          >
                            {isUnpublished ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            <span>{isUnpublished ? "Unpublished" : "Live"}</span>
                          </button>

                          {p.isFeatured && (
                            <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.5 rounded">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleDuplicateProduct(p)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-secondary hover:bg-blue-50 transition-colors"
                            title="Duplicate Product (as draft)"
                          >
                            <Copy className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-secondary hover:bg-blue-50 transition-colors"
                            title="Edit Product & Offers"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-5 right-5 p-2 text-gray-400 hover:text-charcoal rounded-full hover:bg-surface transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-primary font-display">
                  {isEditing ? "Edit Product & Affiliate Links" : "Add New Product"}
                </h3>
                <p className="text-xs text-gray-400">
                  Manage product specifications, image, and external affiliate merchant offers.
                </p>
              </div>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-5">
              {/* Product Title */}
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. 6-Piece Reusable Stretch Silicone Food Lids Set"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                />
              </div>

              {/* Category, Brand & Pricing */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs bg-white text-charcoal focus:border-secondary outline-none"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                    Brand / Store Name
                  </label>
                  <input
                    type="text"
                    value={customBrandName}
                    onChange={(e) => setCustomBrandName(e.target.value)}
                    placeholder="e.g. Seiko, boAt, AVNIVO"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                    Selling / Offer Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={indicativePrice}
                    onChange={(e) => setIndicativePrice(e.target.value)}
                    placeholder="249"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                    Original Price / MRP (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="499"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                  />
                </div>
              </div>

              {/* Stock Quantity, Sizes & Colors (Amazon-Style Inventory & Variants) */}
              <div className="bg-blue-50/40 p-4 rounded-2xl border border-blue-100 space-y-3.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[11px] font-extrabold text-primary uppercase tracking-wider">
                    Inventory Stock, Sizes &amp; Color Variants
                  </span>
                  <span className="text-[10px] text-secondary font-semibold">
                    Amazon-style buy box &amp; variant pills
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                      Available Stock Quantity *
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={stockQuantity}
                      onChange={(e) => setStockQuantity(e.target.value)}
                      placeholder="e.g. 15"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white focus:border-secondary outline-none font-bold"
                    />
                    <p className="text-[10px] text-gray-400 mt-1">
                      0 = Out of Stock • Auto-reduces on orders
                    </p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                      Available Sizes (Comma Separated)
                    </label>
                    <input
                      type="text"
                      value={sizesInput}
                      onChange={(e) => setSizesInput(e.target.value)}
                      placeholder="e.g. S, M, L, XL or 40mm, 42mm"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white focus:border-secondary outline-none"
                    />
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {["S, M, L, XL", "6, 7, 8, 9, 10", "Free Size", "40mm, 42mm"].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setSizesInput(preset)}
                          className="text-[9px] px-1.5 py-0.5 bg-white border border-gray-200 hover:border-secondary rounded text-gray-600 font-semibold"
                        >
                          +{preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                      Available Colors (Optional)
                    </label>
                    <input
                      type="text"
                      value={colorsInput}
                      onChange={(e) => setColorsInput(e.target.value)}
                      placeholder="e.g. Black, Silver, Gold"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white focus:border-secondary outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Multi-Image Upload (Up to 6 Photos) */}
              <div className="bg-surface p-4 rounded-2xl border border-gray-200/80 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase">
                      Product Photos (Upload up to 6 Photos)
                    </label>
                    <p className="text-[10px] text-gray-400">
                      Upload multiple angles: Front, Back, Features, Packaging. ({imageUrls.length}/6 photos added)
                    </p>
                  </div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-50 text-secondary border border-blue-200">
                    {imageUrls.length} of 6 Added
                  </span>
                </div>

                {/* Upload Buttons & URL Input */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="url"
                      value={singleUrlInput}
                      onChange={(e) => setSingleUrlInput(e.target.value)}
                      placeholder="Paste image URL (https://...) and click Add"
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:border-secondary outline-none bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      disabled={!singleUrlInput.trim() || imageUrls.length >= 6}
                      className="px-3.5 py-2.5 bg-gray-800 text-white hover:bg-black rounded-xl text-xs font-semibold shadow-sm transition-all shrink-0 disabled:opacity-40"
                    >
                      Add URL
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage || imageUrls.length >= 6}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-secondary text-white hover:bg-secondary/90 rounded-xl text-xs font-semibold shadow-sm transition-all shrink-0 disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? "Uploading..." : "Upload Photos"}</span>
                  </button>
                </div>

                {uploadError && (
                  <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {/* Image Thumbnails Gallery Grid */}
                {imageUrls.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 pt-2">
                    {imageUrls.map((url, idx) => (
                      <div
                        key={idx}
                        className={`relative rounded-xl border p-1 bg-white flex flex-col items-center justify-between group overflow-hidden ${
                          idx === 0 ? "border-secondary ring-2 ring-secondary/20" : "border-gray-200"
                        }`}
                      >
                        <div className="w-full h-20 flex items-center justify-center bg-gray-50 rounded-lg overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt={`Photo ${idx + 1}`}
                            className="w-full h-full object-contain"
                          />
                        </div>

                        {/* Top Badges */}
                        <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between">
                          {idx === 0 ? (
                            <span className="text-[8px] font-extrabold bg-secondary text-white px-1.5 py-0.5 rounded shadow">
                              ★ COVER
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetCoverImage(idx)}
                              className="text-[8px] font-bold bg-black/60 hover:bg-secondary text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Set as Main Cover Photo"
                            >
                              Make Cover
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-700 transition-colors shadow"
                            title="Remove Photo"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-[9px] text-gray-400 mt-1">Photo {idx + 1}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Video Upload & URL (Up to 2 Videos) */}
              <div className="bg-surface p-4 rounded-2xl border border-gray-200/80 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase flex items-center gap-1.5">
                      <Film className="w-3.5 h-3.5 text-secondary" />
                      Product Videos (Upload up to 2 Videos or Paste YouTube / MP4 Links)
                    </label>
                    <p className="text-[10px] text-gray-400">
                      Add up to 2 videos (up to 50 MB each): Demo, Unboxing, or Review. ({videoUrls.length}/2 added)
                    </p>
                  </div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-50 text-secondary border border-blue-200">
                    {videoUrls.length} of 2 Added
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="url"
                      value={singleVideoUrlInput}
                      onChange={(e) => {
                        setSingleVideoUrlInput(e.target.value);
                        if (videoUploadError) setVideoUploadError("");
                      }}
                      placeholder="Paste YouTube / Reel / .mp4 link & click Add"
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:border-secondary outline-none bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddVideoUrl}
                      disabled={!singleVideoUrlInput.trim() || videoUrls.length >= 2}
                      className="px-3.5 py-2.5 bg-gray-800 text-white hover:bg-black rounded-xl text-xs font-semibold shadow-sm transition-all shrink-0 disabled:opacity-40"
                    >
                      Add URL
                    </button>
                  </div>

                  <input
                    ref={videoInputRef}
                    type="file"
                    multiple
                    accept="video/mp4,video/webm,video/quicktime,video/*"
                    onChange={handleVideoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    disabled={uploadingVideo || videoUrls.length >= 2}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gray-900 text-white hover:bg-black rounded-xl text-xs font-semibold shadow-sm transition-all shrink-0 disabled:opacity-50"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>
                      {uploadingVideo
                        ? `Uploading (${videoUploadProgress}%)...`
                        : "Upload Video(s)"}
                    </span>
                  </button>
                </div>

                {/* Progress Bar during large video upload */}
                {uploadingVideo && (
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-secondary h-2 transition-all duration-200"
                      style={{ width: `${Math.max(5, videoUploadProgress)}%` }}
                    />
                  </div>
                )}

                {videoUploadError && (
                  <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{videoUploadError}</span>
                  </div>
                )}

                {/* Uploaded / Linked Videos Previews (up to 2) */}
                {videoUrls.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {videoUrls.map((vUrl, idx) => (
                      <div
                        key={idx}
                        className={`p-3 bg-white border rounded-xl flex flex-col gap-2.5 ${
                          idx === 0 ? "border-secondary ring-1 ring-secondary/20" : "border-gray-200"
                        }`}
                      >
                        <div className="w-full h-32 bg-black rounded-lg overflow-hidden flex items-center justify-center relative">
                          {vUrl.includes("youtube.com") || vUrl.includes("youtu.be") ? (
                            <div className="text-white text-center p-2">
                              <Play className="w-7 h-7 mx-auto mb-1 text-red-500 fill-red-500" />
                              <span className="text-[10px] font-bold block">YouTube Video {idx + 1}</span>
                            </div>
                          ) : (
                            <video src={vUrl} controls className="w-full h-full object-contain" />
                          )}
                          <span className="absolute top-1.5 left-1.5 text-[9px] font-extrabold bg-black/75 text-white px-2 py-0.5 rounded">
                            {idx === 0 ? "★ Video 1 (Main)" : `Video ${idx + 1}`}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] text-gray-400 truncate flex-1">{vUrl}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryVideo(idx)}
                                className="text-[10px] font-bold text-secondary hover:underline"
                              >
                                Make Main
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveVideo(idx)}
                              className="inline-flex items-center gap-1 text-[11px] text-red-600 hover:text-red-700 font-semibold"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Descriptions */}
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Short Highlight / Tagline
                </label>
                <input
                  type="text"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Set of 6 expandable airtight silicone lids to replace single-use plastic wrap."
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:border-secondary outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Detailed Description (About This Item)
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe material, compatibility, pack contents, and practical daily use..."
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:border-secondary outline-none"
                />
              </div>

              {/* Top Highlights (Amazon Bullet Checkmarks) */}
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Top Highlights / Key Features (1 Bullet per Line)
                </label>
                <textarea
                  rows={3}
                  value={keyFeaturesText}
                  onChange={(e) => setKeyFeaturesText(e.target.value)}
                  placeholder={"Stainless steel strap withstands daily wear and water\nWater-resistant up to 100 meters\n100% Genuine product with sealed packaging"}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:border-secondary outline-none"
                />
              </div>

              {/* Technical Specifications Table Builder */}
              <div className="bg-surface p-4 rounded-2xl border border-gray-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-bold text-primary uppercase">
                    Product Specifications (e.g. Dial Color, Material, Weight)
                  </label>
                  <button
                    type="button"
                    onClick={() => setSpecRows((prev) => [...prev, { key: "", value: "" }])}
                    className="text-[11px] font-bold text-secondary hover:underline"
                  >
                    + Add Spec Row
                  </button>
                </div>
                <div className="space-y-2">
                  {specRows.map((row, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={row.key}
                        onChange={(e) => {
                          const next = [...specRows];
                          next[idx].key = e.target.value;
                          setSpecRows(next);
                        }}
                        placeholder="Attribute (e.g. Material)"
                        className="col-span-5 px-2.5 py-1.5 bg-white rounded-lg border border-gray-200 text-xs outline-none focus:border-secondary"
                      />
                      <input
                        type="text"
                        value={row.value}
                        onChange={(e) => {
                          const next = [...specRows];
                          next[idx].value = e.target.value;
                          setSpecRows(next);
                        }}
                        placeholder="Value (e.g. Stainless Steel)"
                        className="col-span-6 px-2.5 py-1.5 bg-white rounded-lg border border-gray-200 text-xs outline-none focus:border-secondary"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSpecRows((prev) =>
                            prev.length > 1 ? prev.filter((_, i) => i !== idx) : [{ key: "", value: "" }]
                          )
                        }
                        className="col-span-1 p-1.5 text-gray-400 hover:text-red-600 flex justify-center"
                        title="Remove spec"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Amazon-Style Seller, Warranty, Return & Delivery Badges */}
              <div className="bg-surface p-4 rounded-2xl border border-gray-200/80 space-y-3">
                <span className="text-[11px] font-bold text-primary uppercase block">
                  Seller Info, Warranty, Returns &amp; Delivery Badges
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      Sold By / Seller Name
                    </label>
                    <input
                      type="text"
                      value={soldBy}
                      onChange={(e) => setSoldBy(e.target.value)}
                      placeholder="AVNIVO Direct"
                      className="w-full px-3 py-2 bg-white rounded-xl border border-gray-200 text-xs outline-none focus:border-secondary"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      Delivery Timeline
                    </label>
                    <input
                      type="text"
                      value={deliveryInfo}
                      onChange={(e) => setDeliveryInfo(e.target.value)}
                      placeholder="Free Delivery (3-5 Days)"
                      className="w-full px-3 py-2 bg-white rounded-xl border border-gray-200 text-xs outline-none focus:border-secondary"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      Warranty Policy
                    </label>
                    <input
                      type="text"
                      value={warrantyInfo}
                      onChange={(e) => setWarrantyInfo(e.target.value)}
                      placeholder="e.g. 1 Year Brand Warranty"
                      className="w-full px-3 py-2 bg-white rounded-xl border border-gray-200 text-xs outline-none focus:border-secondary"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      Return / Replacement Policy
                    </label>
                    <input
                      type="text"
                      value={returnPolicy}
                      onChange={(e) => setReturnPolicy(e.target.value)}
                      placeholder="e.g. 7 Days Returnable"
                      className="w-full px-3 py-2 bg-white rounded-xl border border-gray-200 text-xs outline-none focus:border-secondary"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-primary cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={codAvailable}
                    onChange={(e) => setCodAvailable(e.target.checked)}
                    className="rounded text-secondary"
                  />
                  <span>Pay on Delivery (Cash on Delivery) Available</span>
                </label>
              </div>

              {/* EMI (Easy Monthly Installments) Configuration */}
              <div className="bg-indigo-50/60 p-4 rounded-2xl border border-indigo-100 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[11px] font-extrabold text-primary uppercase tracking-wider">
                    EMI Options (Monthly Installments for Expensive Items)
                  </span>
                  {indicativePrice && isProductEmiEligible(Number(indicativePrice), emiEnabled, noCostEmi) && (
                    <span className="text-[10px] font-bold bg-indigo-600 text-white px-2.5 py-0.5 rounded-full">
                      EMI starts at {formatINR(getLowestMonthlyEmi(Number(indicativePrice), Number(emiInterestRate) || 15, noCostEmi).monthlyEmi)}/mo
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                  <label className="flex items-center gap-2 text-xs font-semibold text-primary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={emiEnabled}
                      onChange={(e) => setEmiEnabled(e.target.checked)}
                      className="rounded text-secondary"
                    />
                    <span>Enable EMI Option</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-semibold text-emerald-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={noCostEmi}
                      onChange={(e) => setNoCostEmi(e.target.checked)}
                      disabled={!emiEnabled}
                      className="rounded text-emerald-600"
                    />
                    <span>No Cost EMI (0% Interest)</span>
                  </label>

                  {!noCostEmi && (
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                        Annual Interest Rate (% p.a.)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="36"
                        disabled={!emiEnabled}
                        value={emiInterestRate}
                        onChange={(e) => setEmiInterestRate(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white rounded-xl border border-gray-200 text-xs outline-none focus:border-secondary"
                      />
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-gray-500">
                  Products priced ₹1,500+ (or any product with No Cost EMI checked) automatically display monthly EMI plans (3, 6, 9, 12, 18, 24 months) and allow EMI selection in Checkout.
                </p>
              </div>

              {/* Merchant Offers Section */}
              <div className="pt-3 border-t border-gray-100 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-bold text-primary uppercase">
                    Partner Merchant Affiliate Links & Offers
                  </label>
                  <span className="text-[10px] text-gray-400">
                    Amazon, Flipkart, Meesho, Croma
                  </span>
                </div>

                <div className="space-y-2">
                  {offers.map((offer, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-surface rounded-xl border border-gray-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                    >
                      <div className="sm:col-span-3 font-bold text-xs text-primary flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-secondary" />
                        <span>{offer.merchantName}</span>
                      </div>

                      <div className="sm:col-span-6">
                        <input
                          type="url"
                          value={offer.affiliateUrl}
                          onChange={(e) => {
                            const newOffers = [...offers];
                            newOffers[idx].affiliateUrl = e.target.value;
                            setOffers(newOffers);
                          }}
                          placeholder={`Enter ${offer.merchantName} affiliate URL...`}
                          className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-gray-200 text-[11px] outline-none focus:border-secondary"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <input
                          type="number"
                          step="0.01"
                          value={offer.indicativePrice}
                          onChange={(e) => {
                            const newOffers = [...offers];
                            newOffers[idx].indicativePrice = e.target.value;
                            setOffers(newOffers);
                          }}
                          placeholder="Price (₹)"
                          className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-gray-200 text-[11px] outline-none focus:border-secondary"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visibility & Badges */}
              <div className="pt-3 border-t border-gray-100">
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-2">
                  Visibility & Homepage Badges
                </label>
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={availability === "IN_STOCK"}
                      onChange={(e) => setAvailability(e.target.checked ? "IN_STOCK" : "UNPUBLISHED")}
                      className="rounded text-secondary focus:ring-0"
                    />
                    <span>Publish (Live on Website)</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="rounded text-secondary focus:ring-0"
                    />
                    <span>Featured Product</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isTrending}
                      onChange={(e) => setIsTrending(e.target.checked)}
                      className="rounded text-secondary focus:ring-0"
                    />
                    <span>Trending Now</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isBestDeal}
                      onChange={(e) => setIsBestDeal(e.target.checked)}
                      className="rounded text-secondary focus:ring-0"
                    />
                    <span>Best Deal</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isTopPick}
                      onChange={(e) => setIsTopPick(e.target.checked)}
                      className="rounded text-secondary focus:ring-0"
                    />
                    <span>Editorial Top Pick</span>
                  </label>
                </div>
              </div>

              {/* Bottom Error Indicator if any */}
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-surface transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-secondary hover:bg-secondary-dark text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>{submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Product"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
