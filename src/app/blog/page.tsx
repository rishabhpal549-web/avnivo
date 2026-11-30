import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Clock, BookOpen, User, ArrowRight, Tag, Sparkles, ShoppingBag } from "lucide-react";

export const metadata = {
  title: "Buying Guides, Product Reviews & Smart Shopping Tips | AVNIVO",
  description:
    "Expert shopping guides, deal strategies, and unbiassed product comparisons to help you get the best value on electronics, fashion, kitchen, and home essentials in India.",
};

export const dynamic = "force-dynamic";

export default async function BlogIndexPage() {
  let posts: any[] = [];

  try {
    posts = await prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (err) {
    console.warn("Prisma blog fetch fallback to Supabase REST");
  }

  // Supabase REST fallback if Prisma is unavailable
  if (!posts || posts.length === 0) {
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ibrzfiwskfhlkfdjbyfv.supabase.co";
      const supabaseKey =
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlicnpmaXdza2ZobGtmZGpieWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNjY1NjcsImV4cCI6MjExMDg0MjU2N30.XQALfrWAZbazKNZJpbxXAYr9DBr7IUURKE45jjsfF3o";

      const res = await fetch(
        `${supabaseUrl}/rest/v1/BlogPost?published=eq.true&select=id,title,slug,summary,category,coverImage,authorName,authorRole,readTimeMinutes,createdAt,updatedAt&order=createdAt.desc`,
        {
          headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
          cache: "no-store",
        }
      );
      if (res.ok) {
        posts = await res.json();
      }
    } catch (e) {
      console.error("Blog REST fallback error:", e);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Header Banner */}
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-secondary text-xs font-bold rounded-full border border-blue-200">
          <BookOpen className="w-3.5 h-3.5" />
          <span>AVNIVO Editorial Hub</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-primary font-display">
          Buying Guides & Expert Reviews
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
          Unbiased product advice written by analysts and category specialists to help Indian consumers spend smarter and save more.
        </p>
      </div>

      {/* When no posts exist, show neat empty state */}
      {posts.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 sm:p-14 text-center border border-gray-100 shadow-sm max-w-lg mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-secondary flex items-center justify-center mx-auto">
            <BookOpen className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-primary font-display">
              Editorial Guides Coming Soon
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-2 leading-relaxed">
              Our research team is currently preparing in-depth buying guides, price comparisons, and product teardowns. Check back soon for new articles!
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-dark text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-all shadow-md"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Explore Products</span>
            </Link>
            <Link
              href="/categories"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-surface hover:bg-gray-100 text-charcoal font-bold px-5 py-2.5 rounded-xl text-xs border border-gray-200 transition-all"
            >
              <span>Browse Categories</span>
            </Link>
          </div>
        </div>
      ) : (
        /* Grid of Articles */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {posts.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-3xl border border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all overflow-hidden flex flex-col group"
            >
              {post.coverImage && (
                <div className="h-52 overflow-hidden bg-surface relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-primary/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                    {post.category}
                  </span>
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-gray-400 mb-2">
                    <div className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5" />
                      <span>{post.authorName || "AVNIVO Editorial"}</span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{post.readTimeMinutes || 4} min read</span>
                    </div>
                  </div>

                  <Link href={`/blog/${post.slug}`}>
                    <h2 className="text-lg font-bold text-primary group-hover:text-secondary transition-colors line-clamp-2 mb-2 leading-snug">
                      {post.title}
                    </h2>
                  </Link>

                  <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed mb-4">
                    {post.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="text-xs font-bold text-secondary group-hover:translate-x-1 transition-transform flex items-center gap-1"
                  >
                    <span>Read Full Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
