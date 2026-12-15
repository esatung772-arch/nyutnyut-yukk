"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Package,
  Plus,
  Send,
  ShoppingBag,
  Store,
  Trash2,
  TrendingUp,
  Truck,
  Zap,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import {
  CATEGORIES,
  formatDateID,
  formatRupiah,
  UNSPLASH_PRESETS,
} from "@/lib/format";
import { CategoryName, OrderStatus } from "@/types/marketplace";

export default function SellerDashboardPage() {
  const {
    products,
    orders,
    addSellerProduct,
    deleteSellerProduct,
    updateOrderStatus,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<"orders" | "products" | "add">(
    "orders"
  );
  const [orderScope, setOrderScope] = useState<"all" | "my_store">("all");

  // Add Product Form State
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CategoryName>("Elektronik");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [stock, setStock] = useState("25");
  const [city, setCity] = useState("Jakarta Selatan");
  const [image, setImage] = useState(UNSPLASH_PRESETS[0].url);
  const [description, setDescription] = useState("");
  const [isFlashSale, setIsFlashSale] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const myProducts = useMemo(
    () => products.filter((p) => p.store.isUserStore),
    [products]
  );

  const visibleOrders = useMemo(() => {
    if (orderScope === "my_store") {
      return orders.filter((o) => o.store.isUserStore);
    }
    return orders;
  }, [orders, orderScope]);

  const stats = useMemo(() => {
    const perluDiproses = visibleOrders.filter(
      (o) => o.status === "Menunggu Pembayaran" || o.status === "Diproses"
    ).length;
    const dikirim = visibleOrders.filter((o) => o.status === "Dikirim").length;
    const revenue = visibleOrders
      .filter((o) => o.status !== "Dibatalkan")
      .reduce((sum, o) => sum + o.subtotal, 0);
    return { perluDiproses, dikirim, revenue };
  }, [visibleOrders]);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericOriginal = originalPrice ? Number(originalPrice) : undefined;
    const numericStock = Number(stock);

    if (!name.trim() || !numericPrice || numericPrice <= 0) return;

    setSubmitting(true);
    const created = await addSellerProduct({
      name: name.trim(),
      category,
      price: numericPrice,
      originalPrice: numericOriginal,
      stock: Math.max(1, numericStock || 10),
      city: city.trim() || "Jakarta Selatan",
      image: image.trim() || UNSPLASH_PRESETS[0].url,
      description:
        description.trim() ||
        `${name.trim()} produk unggulan resmi dari nyutnyut Official Store. Stok siap kirim hari ini!`,
      isFlashSale,
    });
    setSubmitting(false);

    if (created) {
      setName("");
      setPrice("");
      setOriginalPrice("");
      setStock("25");
      setDescription("");
      setIsFlashSale(false);
      setActiveTab("products");
    }
  };

  const renderStatusPill = (status: OrderStatus) => {
    const styles: Record<OrderStatus, string> = {
      "Menunggu Pembayaran": "bg-amber-50 text-amber-700 border-amber-200",
      Diproses: "bg-blue-50 text-blue-700 border-blue-200",
      Dikirim: "bg-purple-50 text-purple-700 border-purple-200",
      Selesai: "bg-[#EBFFEF] text-[#03AC0E] border-[#B8F1BC]",
      Dibatalkan: "bg-red-50 text-red-600 border-red-200",
    };
    return (
      <span
        className={`px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${styles[status]}`}
      >
        {status}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-5 sm:py-7 pb-24 lg:pb-10 space-y-6">
      {/* Seller Hero Banner */}
      <div className="bg-gradient-to-r from-[#03AC0E] to-[#027A0A] rounded-3xl p-5 sm:p-7 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center shrink-0">
            <Store className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold">
                Dashboard Toko Saya
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold">
                <BadgeCheck className="w-3.5 h-3.5" />
                nyutnyut Official Store
              </span>
            </div>
            <p className="text-xs sm:text-sm text-white/85 mt-1">
              Tambah produk baru langsung ke halaman utama dan proses pesanan
              masuk secara real-time.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab("add")}
            className="px-4 py-2.5 rounded-xl bg-white text-[#03AC0E] hover:bg-[#EBFFEF] font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Produk
          </button>
          <Link
            href="/"
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali Belanja
          </Link>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold">
            <span>Produk Toko Saya</span>
            <Package className="w-4 h-4 text-[#03AC0E]" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900 mt-2 tabular-nums">
            {myProducts.length}
          </p>
          <p className="text-[11px] text-[#03AC0E] font-semibold mt-0.5">
            Aktif di halaman utama
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold">
            <span>Perlu Diproses</span>
            <ShoppingBag className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900 mt-2 tabular-nums">
            {stats.perluDiproses}
          </p>
          <p className="text-[11px] text-blue-600 font-semibold mt-0.5">
            Siap terima & kirim
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold">
            <span>Sedang Dikirim</span>
            <Truck className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900 mt-2 tabular-nums">
            {stats.dikirim}
          </p>
          <p className="text-[11px] text-purple-600 font-semibold mt-0.5">
            Dalam perjalanan kurir
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold">
            <span>Total Penjualan</span>
            <TrendingUp className="w-4 h-4 text-[#03AC0E]" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-gray-900 mt-2 tabular-nums truncate">
            {formatRupiah(stats.revenue)}
          </p>
          <p className="text-[11px] text-gray-500 mt-0.5">
            Akumulasi transaksi aktif
          </p>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-2 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
              activeTab === "orders"
                ? "bg-[#03AC0E] text-white"
                : "text-gray-600 hover:bg-[#F0F3F7]"
            }`}
          >
            Pesanan Masuk ({visibleOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
              activeTab === "products"
                ? "bg-[#03AC0E] text-white"
                : "text-gray-600 hover:bg-[#F0F3F7]"
            }`}
          >
            Produk Saya ({myProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("add")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors inline-flex items-center gap-1 cursor-pointer ${
              activeTab === "add"
                ? "bg-[#03AC0E] text-white"
                : "text-[#03AC0E] bg-[#EBFFEF] hover:bg-[#03AC0E] hover:text-white"
            }`}
          >
            <Plus className="w-4 h-4" />
            Tambah Produk Baru
          </button>
        </div>

        {activeTab === "orders" && (
          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setOrderScope("all")}
              className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                orderScope === "all"
                  ? "bg-gray-900 text-white"
                  : "bg-[#F0F3F7] text-gray-600"
              }`}
            >
              Semua Pesanan ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setOrderScope("my_store")}
              className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                orderScope === "my_store"
                  ? "bg-gray-900 text-white"
                  : "bg-[#F0F3F7] text-gray-600"
              }`}
            >
              Khusus Toko Saya
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: Pesanan Masuk */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {visibleOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200/80 p-10 text-center text-sm text-gray-500">
              Belum ada pesanan masuk pada filter ini.
            </div>
          ) : (
            visibleOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden"
              >
                <div className="px-5 py-3 bg-[#F9FAFB] border-b border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {renderStatusPill(order.status)}
                    <span className="font-mono font-bold text-gray-700">
                      {order.invoiceNumber}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-500">
                      {formatDateID(order.createdAt)}
                    </span>
                  </div>
                  <span className="font-bold text-gray-700">
                    Pembeli: {order.buyerName} ({order.store.name})
                  </span>
                </div>

                <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2.5 flex-1">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <img
                          src={it.image}
                          alt={it.productName}
                          className="w-14 h-14 rounded-xl object-cover bg-[#F0F3F7] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-gray-900 line-clamp-1">
                            {it.productName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {it.variantName} • {it.quantity} barang •{" "}
                            <strong className="text-gray-800 tabular-nums">
                              {formatRupiah(it.price * it.quantity)}
                            </strong>
                          </p>
                          {it.note && (
                            <p className="text-[11px] text-[#03AC0E] mt-0.5">
                              Catatan: &ldquo;{it.note}&rdquo;
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Seller Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100 shrink-0">
                    <div className="text-left lg:text-right mr-2">
                      <p className="text-[11px] text-gray-500">
                        Kurir: {order.shippingMethod.label}
                      </p>
                      <p className="text-base font-extrabold text-gray-900 tabular-nums">
                        {formatRupiah(order.totalAmount)}
                      </p>
                    </div>

                    {order.status === "Menunggu Pembayaran" && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "Diproses")}
                        className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Terima Pesanan
                      </button>
                    )}

                    {order.status === "Diproses" && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "Dikirim")}
                        className="px-4 py-2.5 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        Kirim Barang
                      </button>
                    )}

                    {order.status === "Dikirim" && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "Selesai")}
                        className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Tandai Selesai
                      </button>
                    )}

                    {order.status === "Selesai" && (
                      <span className="text-xs font-bold text-[#03AC0E] px-3 py-1.5 rounded-xl bg-[#EBFFEF]">
                        Transaksi Selesai ✓
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: Daftar Produk Toko Saya */}
      {activeTab === "products" && (
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-extrabold text-base text-gray-900">
              Etalase Produk Toko Saya
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab("add")}
              className="px-3.5 py-2 rounded-xl bg-[#03AC0E] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Produk
            </button>
          </div>

          <div className="divide-y divide-gray-100">
            {myProducts.map((prod) => (
              <div
                key={prod.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={prod.images[0]}
                    alt={prod.name}
                    className="w-16 h-16 rounded-xl object-cover bg-[#F0F3F7] shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-[#EBFFEF] text-[#03AC0E] text-[10px] font-bold">
                        {prod.category}
                      </span>
                      {prod.isFlashSale && (
                        <span className="px-2 py-0.5 rounded bg-red-50 text-red-600 text-[10px] font-bold">
                          Flash Sale
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-gray-900 line-clamp-1 mt-1">
                      {prod.name}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                      <span className="font-extrabold text-gray-900 tabular-nums">
                        {formatRupiah(prod.price)}
                      </span>
                      <span>•</span>
                      <span>Stok: {prod.stock}</span>
                      <span>•</span>
                      <span>Terjual: {prod.soldCount}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/product/${prod.id}`}
                    className="px-3 py-2 rounded-xl border border-gray-300 hover:border-[#03AC0E] hover:text-[#03AC0E] text-xs font-bold text-gray-700 inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Lihat
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteSellerProduct(prod.id)}
                    className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    aria-label="Hapus produk"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Tambah Produk Baru */}
      {activeTab === "add" && (
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 sm:p-7">
          <div className="pb-4 mb-5 border-b border-gray-100">
            <h2 className="text-lg font-extrabold text-gray-900">
              Tambah Produk Baru ke Etalase
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Produk yang kamu simpan akan langsung tayang di Halaman Utama
              nyutnyut,YUKK dan bisa langsung dibeli!
            </p>
          </div>

          <form
            onSubmit={handleAddProduct}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            <div className="lg:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: TWS Earbuds Pro Noise Cancelling Bass Mantap"
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E] focus:ring-2 focus:ring-[#03AC0E]/15"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                    Kategori *
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as CategoryName)
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-gray-300 bg-white text-sm font-semibold focus:outline-none focus:border-[#03AC0E]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                    Kota Pengiriman
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Jakarta Selatan"
                    className="w-full h-11 px-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                    Harga Jual (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="199000"
                    className="w-full h-11 px-3.5 rounded-xl border border-gray-300 text-sm tabular-nums focus:outline-none focus:border-[#03AC0E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                    Harga Coret (Opsional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="299000"
                    className="w-full h-11 px-3.5 rounded-xl border border-gray-300 text-sm tabular-nums focus:outline-none focus:border-[#03AC0E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                    Stok Barang *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-gray-300 text-sm tabular-nums focus:outline-none focus:border-[#03AC0E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Deskripsi Produk
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan keunggulan, spesifikasi, dan kelengkapan produk..."
                  className="w-full p-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E]"
                />
              </div>

              <label className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#EBFFEF]/70 border border-[#B8F1BC] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFlashSale}
                  onChange={(e) => setIsFlashSale(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#03AC0E]"
                />
                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-gray-800">
                  <Zap className="w-4 h-4 text-orange-500 fill-orange-500" />
                  <span>Ikutkan ke bagian Kejar Diskon / Flash Sale</span>
                </div>
              </label>
            </div>

            {/* Right Image Picker & Preview */}
            <div className="lg:col-span-5 space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  URL Foto Produk (Unsplash)
                </label>
                <div className="relative">
                  <ImageIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    required
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-gray-300 text-xs sm:text-sm focus:outline-none focus:border-[#03AC0E]"
                  />
                </div>
              </div>

              {/* Quick Unsplash Presets */}
              <div>
                <p className="text-[11px] font-bold text-gray-500 mb-2">
                  Atau pilih cepat foto Unsplash berkualitas tinggi:
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {UNSPLASH_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setImage(preset.url)}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        image === preset.url
                          ? "border-[#03AC0E] ring-2 ring-[#03AC0E]/20"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                      title={preset.label}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Card Preview */}
              <div className="p-4 rounded-2xl bg-[#F0F3F7] border border-gray-200/80 space-y-2.5">
                <p className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider">
                  Pratinjau Kartu Produk
                </p>
                <div className="bg-white rounded-xl overflow-hidden border border-gray-200 flex items-center gap-3 p-2.5">
                  <img
                    src={image || UNSPLASH_PRESETS[0].url}
                    alt="Pratinjau"
                    className="w-20 h-20 rounded-lg object-cover bg-gray-100 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-gray-800 line-clamp-2">
                      {name || "Nama produk kamu akan tampil di sini"}
                    </p>
                    <p className="text-sm font-extrabold text-[#03AC0E] mt-1 tabular-nums">
                      {price ? formatRupiah(Number(price)) : "Rp0"}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {city || "Jakarta Selatan"} • Stok {stock || 0}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] disabled:opacity-60 text-white font-extrabold text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {submitting
                    ? "Menyimpan Produk..."
                    : "Tayangkan Produk ke Halaman Utama"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
