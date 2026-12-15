"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { PROMO_BANNERS } from "@/data/seed";
import { CategoryName } from "@/types/marketplace";

interface PromoCarouselProps {
  onSelectCategory: (cat: CategoryName | "Semua") => void;
}

export default function PromoCarousel({
  onSelectCategory,
}: PromoCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PROMO_BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const goPrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + PROMO_BANNERS.length) % PROMO_BANNERS.length
    );
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % PROMO_BANNERS.length);
  };

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative rounded-2xl md:rounded-3xl overflow-hidden shadow-md group"
    >
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {PROMO_BANNERS.map((banner) => (
          <div
            key={banner.id}
            className={`min-w-full relative bg-gradient-to-r ${banner.gradient} text-white`}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 items-center min-h-[210px] sm:min-h-[250px] md:min-h-[300px]">
              {/* Left Copy */}
              <div className="md:col-span-7 p-6 sm:p-8 md:p-10 z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-[11px] font-bold tracking-wider uppercase border border-white/20">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  {banner.badge}
                </span>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mt-3 leading-tight tracking-tight">
                  {banner.title}
                </h1>
                <p className="text-xs sm:text-sm md:text-base text-white/85 mt-2.5 max-w-xl leading-relaxed">
                  {banner.subtitle}
                </p>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(
                        banner.categoryFilter as CategoryName | "Semua"
                      );
                      const el = document.getElementById("produk-rekomendasi");
                      el?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="px-5 py-2.5 rounded-xl bg-white text-[#03AC0E] font-extrabold text-xs sm:text-sm shadow-sm hover:bg-[#EBFFEF] transition-colors cursor-pointer"
                  >
                    {banner.ctaText}
                  </button>
                </div>
              </div>

              {/* Right Visual */}
              <div className="hidden md:block md:col-span-5 h-full relative">
                <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-transparent to-transparent z-[1]" />
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-[300px] object-cover"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Left / Right Controls */}
      <button
        type="button"
        aria-label="Banner sebelumnya"
        onClick={goPrev}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 md:w-10 md:h-10 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-lg flex items-center justify-center opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        aria-label="Banner berikutnya"
        onClick={goNext}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 md:w-10 md:h-10 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-lg flex items-center justify-center opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-3.5 left-6 md:left-10 flex items-center gap-2 z-10">
        {PROMO_BANNERS.map((b, idx) => (
          <button
            key={b.id}
            type="button"
            aria-label={`Slide ${idx + 1}`}
            onClick={() => setActiveIndex(idx)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === activeIndex
                ? "w-7 bg-white"
                : "w-2 bg-white/45 hover:bg-white/75"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
