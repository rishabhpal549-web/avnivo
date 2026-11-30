import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Layers,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  Smartphone,
  UtensilsCrossed,
  Home,
  Dumbbell,
  BookOpen,
  Baby,
  Compass,
  Watch,
  Tag,
  Headphones,
  Laptop,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Product Categories | Browse All Departments – AVNIVO",
  description:
    "Explore all product categories on AVNIVO. Discover deals and compare verified prices across kitchen accessories, electronics, fashion, fitness, and daily essentials.",
};

const categoryIconMap: Record<string, any> = {
  "kitchen-accessories": UtensilsCrossed,
  "kitchen-appliances": UtensilsCrossed,
  "home-living": Home,
  "home-kitchen": Home,
  "mobile-accessories": Smartphone,
  "smartphones": Smartphone,
  "electronics-gadgets": Sparkles,
  "laptops-computers": Laptop,
  "headphones-audio": Headphones,
  "smartwatches": Watch,
  "fashion-accessories": Watch,
  "fashion-clothing": Tag,
  "mens-fashion": Tag,
  "beauty-personal-care": Sparkles,
  "fitness-accessories": Dumbbell,
  "sports-fitness": Dumbbell,
  "books-stationery": BookOpen,
  "toys-baby-products": Baby,
  "travel-accessories": Compass,
  "travel-lifestyle": Compass,
  "daily-use-products": ShoppingBag,
};

export default async function CategoriesPage() {
  let categories: any[] = [];

  try {
    categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
  } catch (e) {
    console.warn("Prisma categories fetch fallback to Supabase REST");
  }

  if (!categories || categories.length === 0) {
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ibrzfiwskfhlkfdjbyfv.supabase.co";
      const supabaseKey =
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlicnpmaXdza2ZobGtmZGpieWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNjY1NjcsImV4cCI6MjExMDg0MjU2N30.XQALfrWAZbazKNZJpbxXAYr9DBr7IUURKE45jjsfF3o";

      const res = await fetch(
        `${supabaseUrl}/rest/v1/Category?select=id,name,nameHindi,slug,description&order=name.asc`,
        {
          headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
          cache: "no-store",
        }
      );
      if (res.ok) {
        categories = await res.json();
      }
    } catch (err) {
      console.error("Categories REST fallback error:", err);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-secondary text-xs font-bold rounded-full border border-blue-200">
          <Layers className="w-3.5 h-3.5" />
          <span>All Departments</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-primary font-display">
          Product Categories
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
          Browse through our curated departments to discover top deals, verify prices, and find authentic products across India&apos;s leading marketplaces.
        </p>
      </div>

      {/* Categories Grid */}
      {categories.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm max-w-md mx-auto space-y-3">
          <Layers className="w-10 h-10 text-gray-300 mx-auto" />
          <h3 className="text-sm font-bold text-primary">No Categories Found</h3>
          <p className="text-xs text-gray-500">Categories will appear here once loaded.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {categories.map((cat) => {
            const Icon = categoryIconMap[cat.slug] || Layers;
            const productCount = cat._count?.products;

            return (
              <Link
                key={cat.id || cat.slug}
                href={`/category/${cat.slug}`}
                className="bg-white rounded-2xl sm:rounded-3xl p-5 border border-gray-100 hover:border-secondary/40 hover:shadow-lg transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-surface border border-gray-100 flex items-center justify-center text-secondary mb-3.5 group-hover:scale-105 group-hover:bg-blue-50 transition-all">
                    <Icon className="w-5 h-5" />
                  </div>

                  <h2 className="text-sm sm:text-base font-bold text-primary group-hover:text-secondary transition-colors font-display line-clamp-1">
                    {cat.name}
                  </h2>

                  {cat.nameHindi && (
                    <span className="text-[11px] text-gray-400 block mt-0.5 font-medium">
                      {cat.nameHindi}
                    </span>
                  )}

                  {cat.description && (
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-secondary">
                  <span>
                    {productCount !== undefined && productCount > 0
                      ? `${productCount} ${productCount === 1 ? "Product" : "Products"}`
                      : "Explore Deals"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Helpful Quick Navigation Links */}
      <div className="mt-14 bg-surface rounded-3xl p-6 sm:p-8 border border-gray-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div>
          <h3 className="text-base font-bold text-primary font-display">
            Looking for something specific?
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Search our full catalog or view handpicked trending deals across India.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/shop"
            className="px-4 py-2 bg-secondary hover:bg-secondary-dark text-white rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            Browse All Products
          </Link>
          <Link
            href="/deals"
            className="px-4 py-2 bg-white hover:bg-gray-100 text-primary border border-gray-200 rounded-xl text-xs font-bold transition-all"
          >
            Deals Under ₹299
          </Link>
        </div>
      </div>
    </div>
  );
}
