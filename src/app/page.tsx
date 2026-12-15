"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  ChevronDown,
  Coffee,
  Gamepad2,
  HeartPulse,
  Home,
  Shirt,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { CATEGORIES } from "@/lib/format";
import { CategoryName } from "@/types/marketplace";
import PromoCarousel from "@/components/PromoCarousel";
import FlashSaleSection from "@/components/FlashSaleSection";
import ProductCard from "@/components/ProductCard";

const CATEGORY_ICONS: Record<CategoryName, React.ReactNode> = {
  Elektronik: <Smartphone className="w-6 h-6" />,
  Fashion: <Shirt className="w-6 h-6" />,
  "Makanan & Minuman": <Coffee className="w-6 h-6" />,
  Kesehatan: <HeartPulse className="w-6 h-6" />,
  "Rumah Tangga": <Home className="w-6 h-6" />,
  Hobi: <Gamepad2 className="w-6 h-6" />,
};

const PAGE_SIZE = 24;

type SortOption =
  | "relevant"
  | "bestseller"
  | "price_asc"
  | "price_desc"
  | "rating";

export default function HomePage() {
  const {
    products,
    searchQuery,
    selectedCategory,
    setSearchQuery,
    setSelectedCategory,
  } = useMarketplace();
  const [sortBy, setSortBy] = useState<SortOption>("relevant");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Reset pagination to 24 whenever filter/search/sort changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, selectedCategory, sortBy]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCategory =
        selectedCategory === "Semua" || p.category === selectedCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.store.name.toLowerCase().includes(q) ||
        p.store.city.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    const sorted = [...list];
    if (sortBy === "bestseller") {
      sorted.sort((a, b) => b.soldCount - a.soldCount);
    } else if (sortBy === "price_asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    }
    return sorted;
  }, [products, searchQuery, selectedCategory, sortBy]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const remainingCount = Math.max(
    0,
    filteredProducts.length - displayedProducts.length
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 space-y-6">
      {/* 1. Banner Promo Carousel */}
      <PromoCarousel onSelectCategory={setSelectedCategory} />

      {/* 2. Kategori Pilihan */}
      <section className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">
              Kategori Pilihan
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Pilih kategori favorit untuk filter produk secara instan
            </p>
          </div>
          {selectedCategory !== "Semua" && (
            <button
              type="button"
              onClick={() => setSelectedCategory("Semua")}
              className="text-xs font-bold text-[#03AC0E] hover:underline cursor-pointer"
            >
              Reset Kategori
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-4">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => {
                  setSelectedCategory(isActive ? "Semua" : cat.name);
                  const el = document.getElementById("produk-rekomendasi");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`group flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#EBFFEF] border-[#03AC0E] ring-2 ring-[#03AC0E]/20 shadow-sm"
                    : "bg-white border-gray-200/80 hover:border-[#03AC0E]/50 hover:bg-[#F9FAFB]"
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2.5 transition-transform group-hover:scale-105 ${
                    isActive
                      ? "bg-[#03AC0E] text-white"
                      : `${cat.bgClass} ${cat.iconColor}`
                  }`}
                >
                  {CATEGORY_ICONS[cat.name]}
                </div>
                <span
                  className={`text-xs sm:text-sm font-bold leading-tight ${
                    isActive ? "text-[#03AC0E]" : "text-gray-800"
                  }`}
                >
                  {cat.name}
                </span>
                <span className="text-[10px] text-gray-400 mt-0.5 hidden sm:block">
                  {cat.tagline}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Flash Sale / Kejar Diskon */}
      <FlashSaleSection products={products} />

      {/* 4. Feed Produk Rekomendasi */}
      <section id="produk-rekomendasi" className="scroll-mt-24 space-y-4">
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-4 sm:p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EBFFEF] text-[#03AC0E] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">
                  {searchQuery
                    ? `Hasil Pencarian "${searchQuery}"`
                    : selectedCategory !== "Semua"
                    ? `Produk Kategori ${selectedCategory}`
                    : "Rekomendasi Untuk Kamu"}
                </h2>
                <p className="text-xs text-gray-500">
                  Menampilkan {displayedProducts.length} dari{" "}
                  {filteredProducts.length} produk pilihan terbaik
                </p>
              </div>
            </div>

            {/* Sort Control */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-gray-400 shrink-0" />
              <select
                aria-label="Urutkan produk"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 px-3 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm font-semibold text-gray-700 focus:outline-none focus:border-[#03AC0E]"
              >
                <option value="relevant">Paling Sesuai</option>
                <option value="bestseller">Terlaris</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
                <option value="rating">Rating Tertinggi</option>
              </select>
            </div>
          </div>

          {/* Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3 mt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setSelectedCategory("Semua")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                selectedCategory === "Semua"
                  ? "bg-[#03AC0E] text-white"
                  : "bg-[#F0F3F7] text-gray-700 hover:bg-[#EBFFEF] hover:text-[#03AC0E]"
              }`}
            >
              Semua ({products.length})
            </button>
            {CATEGORIES.map((cat) => {
              const catCount = products.filter(
                (p) => p.category === cat.name
              ).length;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                    selectedCategory === cat.name
                      ? "bg-[#03AC0E] text-white"
                      : "bg-[#F0F3F7] text-gray-700 hover:bg-[#EBFFEF] hover:text-[#03AC0E]"
                  }`}
                >
                  {cat.name} ({catCount})
                </button>
              );
            })}
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-red-50 text-red-600 hover:bg-red-100 shrink-0 cursor-pointer"
              >
                <span>Hapus pencarian</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200/80 p-12 text-center">
            <p className="text-base font-bold text-gray-800">
              Produk tidak ditemukan
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Coba kata kunci lain atau lihat semua produk rekomendasi kami.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("Semua");
              }}
              className="mt-4 px-5 py-2.5 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white text-sm font-bold cursor-pointer"
            >
              Tampilkan Semua Produk
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {displayedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Load More Pagination Bar (appears whenever total > 24) */}
            {filteredProducts.length > PAGE_SIZE && (
              <div className="pt-4 flex flex-col items-center gap-3">
                <p className="text-xs font-medium text-gray-500">
                  Menampilkan{" "}
                  <strong className="text-gray-900">
                    {displayedProducts.length}
                  </strong>{" "}
                  dari{" "}
                  <strong className="text-gray-900">
                    {filteredProducts.length}
                  </strong>{" "}
                  produk
                </p>
                <div className="w-48 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#03AC0E] transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (displayedProducts.length / filteredProducts.length) *
                            100
                        )
                      )}%`,
                    }}
                  />
                </div>
                {remainingCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="mt-1 inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-white hover:bg-[#EBFFEF] border-2 border-[#03AC0E] text-[#03AC0E] font-extrabold text-sm shadow-sm transition-colors cursor-pointer"
                  >
                    <span>
                      Muat Lebih Banyak ({Math.min(PAGE_SIZE, remainingCount)}{" "}
                      produk lagi)
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                ) : (
                  <p className="text-xs font-bold text-[#03AC0E]">
                    Semua {filteredProducts.length} produk sudah ditampilkan ✓
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
