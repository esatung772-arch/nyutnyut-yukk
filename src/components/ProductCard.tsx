"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, MapPin, Star, Tag, Zap } from "lucide-react";
import { Product } from "@/types/marketplace";
import { formatRupiah, formatSoldCount } from "@/lib/format";

export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="#F0F3F7"/><circle cx="300" cy="255" r="72" fill="#EBFFEF"/><path d="M268 258h64l-8 38h-48l-8-38zm16-14a16 16 0 0 1 32 0" fill="none" stroke="#03AC0E" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><text x="300" y="375" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#03AC0E">nyutnyut,YUKK</text><text x="300" y="405" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#6D7588">Produk Pilihan</text></svg>`
  );

interface ProductCardProps {
  product: Product;
  showFlashProgress?: boolean;
}

export default function ProductCard({
  product,
  showFlashProgress = false,
}: ProductCardProps) {
  const [imgSrc, setImgSrc] = useState(
    product.images[0] || FALLBACK_PRODUCT_IMAGE
  );

  useEffect(() => {
    setImgSrc(product.images[0] || FALLBACK_PRODUCT_IMAGE);
  }, [product.images]);

  const totalFlash = product.flashSaleStockTotal || 50;
  const leftFlash = product.flashSaleStockLeft ?? 8;
  const soldPercent = Math.min(
    96,
    Math.max(15, Math.round(((totalFlash - leftFlash) / totalFlash) * 100))
  );

  const isSeedProduct = /^prod-\d{1,3}$/.test(product.id);
  const productHref = isSeedProduct
    ? `/product/${product.id}`
    : `/product/custom?customId=${encodeURIComponent(product.id)}`;

  return (
    <Link
      href={productHref}
      className="group bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(3,172,14,0.12)] hover:border-[#03AC0E]/40 transition-all duration-200 flex flex-col"
    >
      {/* Product Image */}
      <div className="relative aspect-square bg-[#F0F3F7] overflow-hidden">
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_PRODUCT_IMAGE) {
              setImgSrc(FALLBACK_PRODUCT_IMAGE);
            }
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.discountPercent && product.discountPercent > 0 && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg bg-red-500 text-white text-[11px] font-extrabold shadow-sm tabular-nums">
            -{product.discountPercent}%
          </span>
        )}
        {product.store.isUserStore ? (
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-[#03AC0E] text-white text-[10px] font-bold shadow-sm">
            Toko Saya
          </span>
        ) : product.isFlashSale ? (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-gradient-to-r from-orange-500 to-red-600 text-white text-[10px] font-extrabold shadow-sm">
            <Zap className="w-2.5 h-2.5 fill-white" />
            Flash Sale
          </span>
        ) : null}

        {product.hasCashback && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EBFFEF]/95 border border-[#B8F1BC] text-[#03AC0E] text-[10px] font-extrabold shadow-sm">
            <Tag className="w-2.5 h-2.5" />
            Cashback
          </span>
        )}
      </div>

      {/* Product Body */}
      <div className="p-3 flex flex-col flex-1">
        <h3 className="text-[13px] font-medium text-gray-800 leading-snug line-clamp-2 min-h-[2.35rem] group-hover:text-[#03AC0E] transition-colors">
          {product.name}
        </h3>

        {/* Price Block */}
        <div className="mt-2">
          <p className="text-[15px] font-extrabold text-gray-900 tabular-nums">
            {formatRupiah(product.price)}
          </p>
          {product.originalPrice && product.originalPrice > product.price ? (
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="px-1.5 py-0.5 rounded bg-red-50 text-red-600 text-[10px] font-extrabold tabular-nums">
                {product.discountPercent}%
              </span>
              <span className="text-[11px] text-gray-400 line-through tabular-nums">
                {formatRupiah(product.originalPrice)}
              </span>
            </div>
          ) : (
            <div className="h-[18px]" />
          )}
        </div>

        {/* Flash Sale Stock Bar */}
        {showFlashProgress && (
          <div className="mt-2.5">
            <div className="h-2 w-full rounded-full bg-red-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-600 transition-all"
                style={{ width: `${soldPercent}%` }}
              />
            </div>
            <p className="text-[11px] font-bold text-red-600 mt-1 flex items-center justify-between">
              <span>{leftFlash <= 7 ? "Segera Habis!" : "Laris Terjual"}</span>
              <span className="tabular-nums">Sisa {leftFlash}</span>
            </p>
          </div>
        )}

        {/* Store City & Rating */}
        <div className="mt-auto pt-2.5 space-y-1">
          <div className="flex items-center gap-1 text-[11px] text-gray-500">
            {product.store.badge === "Official Store" ? (
              <BadgeCheck className="w-3.5 h-3.5 text-purple-600 shrink-0" />
            ) : (
              <MapPin className="w-3.5 h-3.5 text-[#03AC0E] shrink-0" />
            )}
            <span className="truncate">{product.store.city}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
            <span className="inline-flex items-center gap-0.5 font-semibold text-gray-700">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
            <span className="text-gray-300">|</span>
            <span className="tabular-nums">
              Terjual {formatSoldCount(product.soldCount)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
