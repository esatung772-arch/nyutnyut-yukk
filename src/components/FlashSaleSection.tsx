"use client";

import React, { useEffect, useState } from "react";
import { Flame, Zap } from "lucide-react";
import { Product } from "@/types/marketplace";
import ProductCard from "@/components/ProductCard";

interface FlashSaleSectionProps {
  products: Product[];
}

export default function FlashSaleSection({ products }: FlashSaleSectionProps) {
  // 2 hours 47 minutes 35 seconds live countdown
  const [secondsLeft, setSecondsLeft] = useState(2 * 3600 + 47 * 60 + 35);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 2 * 3600 + 47 * 60 + 35));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  const flashProducts = products.filter((p) => p.isFlashSale);
  if (flashProducts.length === 0) return null;

  return (
    <section
      id="flash-sale"
      className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden"
    >
      {/* Header Strip */}
      <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-[#EBFFEF] via-white to-orange-50/60 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-white flex items-center justify-center shadow-sm">
              <Zap className="w-4 h-4 fill-white" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 leading-none">
                Kejar Diskon Spesial
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Flash Sale harian stok terbatas
              </p>
            </div>
          </div>

          {/* Countdown Timer */}
          <div className="flex items-center gap-1.5 ml-1">
            <span className="text-xs font-semibold text-gray-500 hidden sm:inline">
              Berakhir dalam
            </span>
            <div className="flex items-center gap-1 font-extrabold text-xs sm:text-sm tabular-nums">
              <span className="px-2 py-1 rounded-lg bg-red-600 text-white shadow-sm">
                {hours}
              </span>
              <span className="text-red-600">:</span>
              <span className="px-2 py-1 rounded-lg bg-red-600 text-white shadow-sm">
                {minutes}
              </span>
              <span className="text-red-600">:</span>
              <span className="px-2 py-1 rounded-lg bg-red-600 text-white shadow-sm">
                {seconds}
              </span>
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold">
          <Flame className="w-3.5 h-3.5 fill-red-500" />
          Diskon s/d 41%
        </span>
      </div>

      {/* Product Strip */}
      <div className="p-4 sm:p-5 bg-gradient-to-b from-[#03AC0E]/[0.04] to-white">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {flashProducts.slice(0, 5).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showFlashProgress
            />
          ))}
        </div>
      </div>
    </section>
  );
}
