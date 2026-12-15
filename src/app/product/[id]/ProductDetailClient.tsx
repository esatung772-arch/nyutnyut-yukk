"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageSquarePlus,
  Minus,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  ThumbsUp,
  Truck,
  X,
  ZoomIn,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRupiah, formatSoldCount } from "@/lib/format";
import ProductCard, { FALLBACK_PRODUCT_IMAGE } from "@/components/ProductCard";

export default function ProductDetailClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { products, addToCart, addProductReview } = useMarketplace();
  const [customId, setCustomId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      setCustomId(sp.get("customId"));
    }
  }, [params.id]);

  const effectiveId =
    params.id === "custom" && customId ? customId : params.id;

  const product = useMemo(
    () => products.find((p) => p.id === effectiveId),
    [products, effectiveId]
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [note, setNote] = useState("");
  const [activeTab, setActiveTab] = useState<"detail" | "ulasan">("detail");

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (product && product.variants.length > 0) {
      setSelectedVariantId(product.variants[0].id);
      setActiveImageIdx(0);
      setQuantity(1);
      setNote("");
      setShowNoteInput(false);
    }
  }, [product?.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!lightboxOpen || !product) return;
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setActiveImageIdx((i) => (i + 1) % product.images.length);
      }
      if (e.key === "ArrowLeft") {
        setActiveImageIdx(
          (i) => (i - 1 + product.images.length) % product.images.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, product]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-gray-200 p-10 max-w-md mx-auto shadow-sm">
          <h1 className="text-xl font-extrabold text-gray-900">
            Produk Tidak Ditemukan
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Produk mungkin sudah dihapus atau tautan tidak valid.
          </p>
          <Link
            href="/"
            className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white text-sm font-bold"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0];
  const maxStock = Math.max(0, activeVariant.stock);
  const effectiveQty = maxStock === 0 ? 0 : Math.min(quantity, maxStock);
  const subtotal = activeVariant.price * effectiveQty;
  const variantDiscount =
    activeVariant.originalPrice &&
    activeVariant.originalPrice > activeVariant.price
      ? Math.round(
          ((activeVariant.originalPrice - activeVariant.price) /
            activeVariant.originalPrice) *
            100
        )
      : null;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 5);

  const handleVariantSelect = (variantId: string) => {
    setSelectedVariantId(variantId);
    const v = product.variants.find((item) => item.id === variantId);
    if (v) {
      setQuantity((q) => Math.max(1, Math.min(q, Math.max(1, v.stock))));
    }
  };

  const handleAddToCart = () => {
    if (maxStock <= 0) return;
    addToCart(product, activeVariant, effectiveQty, note.trim(), false);
  };

  const handleBuyNow = () => {
    if (maxStock <= 0) return;
    addToCart(product, activeVariant, effectiveQty, note.trim(), true);
    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    const ok = await addProductReview(product.id, {
      rating: reviewRating,
      comment: reviewComment.trim(),
      variantName: activeVariant.name,
    });
    if (ok) {
      setReviewComment("");
      setReviewRating(5);
    }
    setSubmittingReview(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 pb-28 lg:pb-10 space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 overflow-x-auto no-scrollbar whitespace-nowrap">
        <Link href="/" className="hover:text-[#03AC0E] font-medium">
          Beranda
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link
          href="/#produk-rekomendasi"
          className="hover:text-[#03AC0E] font-medium"
        >
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-gray-800 font-semibold truncate max-w-[260px] sm:max-w-md">
          {product.name}
        </span>
      </nav>

      {/* Main 3-Column Tokopedia Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Photo Gallery */}
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-3">
          <div className="bg-white rounded-2xl border border-gray-200/80 p-3 shadow-sm">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative w-full aspect-square rounded-xl overflow-hidden bg-[#F0F3F7] block cursor-zoom-in"
            >
              <img
                src={
                  product.images[activeImageIdx] ||
                  product.images[0] ||
                  FALLBACK_PRODUCT_IMAGE
                }
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-sm text-white text-xs font-semibold">
                <ZoomIn className="w-3.5 h-3.5" />
                Perbesar
              </span>
            </button>

            {product.images.length > 1 && (
              <div className="flex items-center gap-2.5 mt-3 overflow-x-auto no-scrollbar pb-0.5">
                {product.images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      activeImageIdx === idx
                        ? "border-[#03AC0E] ring-2 ring-[#03AC0E]/20"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Foto ${idx + 1}`}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CENTER: Product Info, Variants, Description, Seller, Reviews */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-sm space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#EBFFEF] text-[#03AC0E] text-[11px] font-bold">
                  {product.category}
                </span>
                {product.isFlashSale && (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-600 text-[11px] font-bold">
                    Kejar Diskon
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 leading-snug">
                {product.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs sm:text-sm text-gray-600">
                <span className="font-semibold text-gray-800">
                  Terjual {formatSoldCount(product.soldCount)}
                </span>
                <span className="text-gray-300">•</span>
                <span className="inline-flex items-center gap-1 font-bold text-gray-900">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)}
                  <span className="font-normal text-gray-500">
                    ({product.reviewCount} ulasan)
                  </span>
                </span>
              </div>
            </div>

            <div className="pb-4 border-b border-gray-100">
              <p className="text-3xl font-extrabold text-gray-900 tabular-nums">
                {formatRupiah(activeVariant.price)}
              </p>
              {variantDiscount && activeVariant.originalPrice && (
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-600 text-xs font-extrabold tabular-nums">
                    Hemat {variantDiscount}%
                  </span>
                  <span className="text-sm text-gray-400 line-through tabular-nums">
                    {formatRupiah(activeVariant.originalPrice)}
                  </span>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-sm font-bold text-gray-900">
                  Pilih Varian:{" "}
                  <span className="text-[#03AC0E]">{activeVariant.name}</span>
                </p>
                <span className="text-xs font-semibold text-gray-500 tabular-nums">
                  Stok: {activeVariant.stock}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const isSelected = variant.id === activeVariant.id;
                  const outOfStock = variant.stock <= 0;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleVariantSelect(variant.id)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        outOfStock
                          ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed line-through"
                          : isSelected
                          ? "bg-[#EBFFEF] border-[#03AC0E] text-[#03AC0E] ring-2 ring-[#03AC0E]/15"
                          : "bg-white border-gray-300 text-gray-700 hover:border-[#03AC0E]"
                      }`}
                    >
                      {variant.colorHex && (
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                      )}
                      <span>{variant.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              <div className="flex border-b border-gray-200 gap-6">
                <button
                  type="button"
                  onClick={() => setActiveTab("detail")}
                  className={`pb-2.5 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                    activeTab === "detail"
                      ? "border-[#03AC0E] text-[#03AC0E]"
                      : "border-transparent text-gray-500 hover:text-gray-800"
                  }`}
                >
                  Detail Produk
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("ulasan")}
                  className={`pb-2.5 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                    activeTab === "ulasan"
                      ? "border-[#03AC0E] text-[#03AC0E]"
                      : "border-transparent text-gray-500 hover:text-gray-800"
                  }`}
                >
                  Ulasan Pembeli ({product.reviews.length})
                </button>
              </div>

              {activeTab === "detail" ? (
                <div className="pt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-2.5 text-xs bg-[#F0F3F7]/70 p-3.5 rounded-xl">
                    <div>
                      <span className="text-gray-500">Kondisi:</span>{" "}
                      <strong className="text-gray-900">
                        {product.condition}
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-500">Min. Pemesanan:</span>{" "}
                      <strong className="text-gray-900">
                        {product.minOrder} Buah
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-500">Berat Satuan:</span>{" "}
                      <strong className="text-gray-900">
                        {product.weightGram} gr
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-500">Etalase:</span>{" "}
                      <strong className="text-[#03AC0E]">
                        {product.category}
                      </strong>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                    {product.description}
                  </p>
                </div>
              ) : (
                <div className="pt-4 space-y-5">
                  <form
                    onSubmit={handleReviewSubmit}
                    className="p-4 rounded-xl bg-[#F0F3F7]/70 border border-gray-200/80 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                        <MessageSquarePlus className="w-4 h-4 text-[#03AC0E]" />
                        Tulis Ulasan Kamu
                      </p>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="p-0.5 cursor-pointer"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                star <= reviewRating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-gray-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Bagikan pengalamanmu memakai produk ini..."
                      className="w-full p-3 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#03AC0E]"
                    />
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="px-4 py-2 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
                    >
                      {submittingReview ? "Mengirim..." : "Kirim Ulasan"}
                    </button>
                  </form>

                  {product.reviews.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-6">
                      Belum ada ulasan. Jadilah pembeli pertama yang mengulas!
                    </p>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {product.reviews.map((rev) => (
                        <div key={rev.id} className="py-4 first:pt-0 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-[#EBFFEF] text-[#03AC0E] text-xs font-bold flex items-center justify-center">
                                {rev.userName.slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-gray-900">
                                  {rev.userName}
                                </p>
                                <p className="text-[11px] text-gray-400">
                                  Varian: {rev.variantName} • {rev.date}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: 5 }).map((_, idx) => (
                                <Star
                                  key={idx}
                                  className={`w-3.5 h-3.5 ${
                                    idx < rev.rating
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-gray-200"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-gray-700 leading-relaxed">
                            {rev.comment}
                          </p>
                          <div className="flex items-center gap-1 text-[11px] text-gray-400">
                            <ThumbsUp className="w-3 h-3" />
                            <span>{rev.helpfulCount} orang terbantu</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-2xl text-white font-extrabold text-base flex items-center justify-center shadow-sm shrink-0"
                style={{ backgroundColor: product.store.avatarColor }}
              >
                <Store className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-extrabold text-sm sm:text-base text-gray-900">
                    {product.store.name}
                  </h3>
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold">
                    <BadgeCheck className="w-3 h-3" />
                    {product.store.badge}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-gray-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#03AC0E]" />
                    {product.store.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {product.store.rating.toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    Balas {product.store.responseTime}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600 bg-[#F0F3F7] px-3 py-2 rounded-xl shrink-0">
              <Truck className="w-4 h-4 text-[#03AC0E]" />
              <span>Pengiriman dari {product.store.city}</span>
            </div>
          </div>
        </div>

        {/* RIGHT: Sticky Action Card (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-28">
          <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-md space-y-4">
            <h2 className="font-extrabold text-base text-gray-900">
              Atur jumlah dan catatan
            </h2>

            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F0F3F7]">
              <img
                src={product.images[0] || FALLBACK_PRODUCT_IMAGE}
                alt={activeVariant.name}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
                className="w-10 h-10 rounded-lg object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-800 truncate">
                  {activeVariant.name}
                </p>
                <p className="text-[11px] text-gray-500">
                  Stok tersisa:{" "}
                  <strong className="text-gray-800">{maxStock}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="inline-flex items-center rounded-xl border border-gray-300 bg-white overflow-hidden">
                <button
                  type="button"
                  aria-label="Kurangi jumlah"
                  disabled={effectiveQty <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 flex items-center justify-center text-[#03AC0E] hover:bg-[#EBFFEF] disabled:text-gray-300 disabled:hover:bg-transparent cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-11 text-center text-sm font-bold text-gray-900 tabular-nums">
                  {effectiveQty}
                </span>
                <button
                  type="button"
                  aria-label="Tambah jumlah"
                  disabled={effectiveQty >= maxStock}
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                  className="w-9 h-9 flex items-center justify-center text-[#03AC0E] hover:bg-[#EBFFEF] disabled:text-gray-300 disabled:hover:bg-transparent cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-xs text-gray-500">
                Stok Total: <strong className="text-gray-900">{maxStock}</strong>
              </span>
            </div>

            <div>
              {!showNoteInput ? (
                <button
                  type="button"
                  onClick={() => setShowNoteInput(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#03AC0E] hover:underline cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Tambah Catatan untuk Penjual
                </button>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-700">
                      Catatan untuk penjual
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setNote("");
                        setShowNoteInput(false);
                      }}
                      className="text-[11px] text-gray-400 hover:text-gray-700"
                    >
                      Batal
                    </button>
                  </div>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Contoh: Bubble wrap tebal, warna cadangan..."
                    className="w-full h-9 px-3 rounded-xl border border-gray-300 text-xs focus:outline-none focus:border-[#03AC0E]"
                  />
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
              <span className="text-sm text-gray-500 font-medium">
                Subtotal
              </span>
              <span className="text-lg font-extrabold text-gray-900 tabular-nums">
                {formatRupiah(subtotal)}
              </span>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={maxStock <= 0}
                onClick={handleAddToCart}
                className="w-full h-11 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] disabled:bg-gray-300 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>+ Keranjang</span>
              </button>
              <button
                type="button"
                disabled={maxStock <= 0}
                onClick={handleBuyNow}
                className="w-full h-11 rounded-xl bg-white hover:bg-[#EBFFEF] border-2 border-[#03AC0E] text-[#03AC0E] disabled:border-gray-300 disabled:text-gray-400 font-extrabold text-sm transition-colors cursor-pointer"
              >
                Beli Langsung
              </button>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-gray-500 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#03AC0E] shrink-0" />
              <span>Jaminan 100% produk asli & aman di nyutnyut,YUKK</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-[58px] left-0 right-0 z-40 bg-white border-t border-gray-200 px-3 py-2.5 shadow-[0_-6px_20px_rgba(0,0,0,0.08)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5">
          <div>
            <p className="text-[11px] text-gray-500">
              Subtotal ({effectiveQty} brg)
            </p>
            <p className="text-base font-extrabold text-gray-900 tabular-nums">
              {formatRupiah(subtotal)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-gray-300 bg-white">
              <button
                type="button"
                disabled={effectiveQty <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-7 h-9 flex items-center justify-center text-[#03AC0E] disabled:text-gray-300"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-xs font-bold tabular-nums">
                {effectiveQty}
              </span>
              <button
                type="button"
                disabled={effectiveQty >= maxStock}
                onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                className="w-7 h-9 flex items-center justify-center text-[#03AC0E] disabled:text-gray-300"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              disabled={maxStock <= 0}
              onClick={handleBuyNow}
              className="h-9 px-3 rounded-xl border border-[#03AC0E] text-[#03AC0E] text-xs font-extrabold"
            >
              Beli
            </button>
            <button
              type="button"
              disabled={maxStock <= 0}
              onClick={handleAddToCart}
              className="h-9 px-3.5 rounded-xl bg-[#03AC0E] text-white text-xs font-extrabold"
            >
              + Keranjang
            </button>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-4 space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">
            Produk Serupa di {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Tutup pratinjau"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full flex flex-col items-center"
          >
            <img
              src={
                product.images[activeImageIdx] ||
                product.images[0] ||
                FALLBACK_PRODUCT_IMAGE
              }
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
              }}
              className="max-h-[78vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            {product.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIdx(
                      (i) =>
                        (i - 1 + product.images.length) % product.images.length
                    )
                  }
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-gray-900 flex items-center justify-center shadow-lg cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIdx((i) => (i + 1) % product.images.length)
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-gray-900 flex items-center justify-center shadow-lg cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
            <p className="text-white/80 text-xs mt-3 text-center">
              Foto {activeImageIdx + 1} dari {product.images.length} —{" "}
              {product.name}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
