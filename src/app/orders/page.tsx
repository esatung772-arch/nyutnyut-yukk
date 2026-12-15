"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  Store,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatDateID, formatRupiah } from "@/lib/format";
import { Order, OrderStatus } from "@/types/marketplace";

const ORDER_TABS: (OrderStatus | "Semua")[] = [
  "Semua",
  "Menunggu Pembayaran",
  "Diproses",
  "Dikirim",
  "Selesai",
  "Dibatalkan",
];

function getStatusBadgeStyle(status: OrderStatus): string {
  switch (status) {
    case "Menunggu Pembayaran":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Diproses":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Dikirim":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "Selesai":
      return "bg-[#EBFFEF] text-[#03AC0E] border-[#B8F1BC]";
    case "Dibatalkan":
      return "bg-red-50 text-red-600 border-red-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

export default function OrdersPage() {
  const router = useRouter();
  const {
    orders,
    products,
    addToCart,
    updateOrderStatus,
    showToast,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<OrderStatus | "Semua">("Semua");
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    if (activeTab === "Semua") return orders;
    return orders.filter((o) => o.status === activeTab);
  }, [orders, activeTab]);

  const handleBuyAgain = (order: Order) => {
    let added = 0;
    for (const item of order.items) {
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        const variant =
          prod.variants.find((v) => v.id === item.variantId) ||
          prod.variants[0];
        if (variant && variant.stock > 0) {
          addToCart(prod, variant, item.quantity, item.note || "", false);
          added++;
        }
      }
    }
    if (added > 0) {
      router.push("/cart");
    } else {
      showToast("Produk tidak lagi tersedia di etalase", "info");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-5 sm:py-7 pb-24 lg:pb-10 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
            Daftar Transaksi & Lacak Pesanan
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Pantau status belanja, resi pengiriman, dan riwayat transaksimu di
            nyutnyut,YUKK.
          </p>
        </div>
        <Link
          href="/seller"
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl bg-[#EBFFEF] border border-[#B8F1BC] text-[#03AC0E] text-xs font-extrabold hover:bg-[#03AC0E] hover:text-white transition-colors"
        >
          <Store className="w-4 h-4" />
          Simulasikan Kirim di Toko Saya →
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-2 shadow-sm overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 min-w-max">
          {ORDER_TABS.map((tab) => {
            const count =
              tab === "Semua"
                ? orders.length
                : orders.filter((o) => o.status === tab).length;
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? "bg-[#03AC0E] text-white shadow-sm"
                    : "text-gray-600 hover:bg-[#F0F3F7]"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    active
                      ? "bg-white/25 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/80 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#F0F3F7] text-gray-400 mx-auto flex items-center justify-center mb-4">
            <Package className="w-8 h-8" />
          </div>
          <h2 className="text-base font-extrabold text-gray-800">
            Belum ada pesanan pada status &ldquo;{activeTab}&rdquo;
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Mulai jelajahi produk menarik dan selesaikan transaksi pertamamu.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl bg-[#03AC0E] text-white text-sm font-bold"
          >
            <ShoppingBag className="w-4 h-4" />
            Belanja Sekarang
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden hover:border-[#03AC0E]/40 transition-colors"
            >
              {/* Card Top Meta */}
              <div className="px-4 sm:px-5 py-3 bg-[#F9FAFB] border-b border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <span className="inline-flex items-center gap-1.5 font-extrabold text-gray-800">
                    <ShoppingBag className="w-3.5 h-3.5 text-[#03AC0E]" />
                    Belanja
                  </span>
                  <span className="text-gray-500">
                    {formatDateID(order.createdAt)}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${getStatusBadgeStyle(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                  <span className="text-gray-400 font-mono hidden sm:inline">
                    {order.invoiceNumber}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-gray-700">
                  <Store className="w-3.5 h-3.5 text-[#03AC0E]" />
                  <span>{order.store.name}</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-3 flex-1 min-w-0">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex items-start gap-3.5"
                    >
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="w-16 h-16 rounded-xl object-cover bg-[#F0F3F7] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/product/${item.productId}`}
                          className="text-sm font-bold text-gray-900 hover:text-[#03AC0E] line-clamp-2"
                        >
                          {item.productName}
                        </Link>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {item.variantName} • {item.quantity} barang x{" "}
                          <span className="tabular-nums">
                            {formatRupiah(item.price)}
                          </span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total Price Column */}
                <div className="md:border-l md:border-gray-100 md:pl-6 md:text-right flex items-center justify-between md:block pt-3 md:pt-0 border-t md:border-t-0 border-gray-100 shrink-0">
                  <span className="text-xs text-gray-500">Total Belanja</span>
                  <p className="text-lg font-extrabold text-gray-900 tabular-nums">
                    {formatRupiah(order.totalAmount)}
                  </p>
                </div>
              </div>

              {/* Card Action Footer */}
              <div className="px-4 sm:px-5 py-3.5 border-t border-gray-100 bg-white flex flex-wrap items-center justify-between gap-2.5">
                <div className="text-xs text-gray-500 flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-[#03AC0E]" />
                  <span>{order.shippingMethod.courier}</span>
                  {order.resiNumber && (
                    <span className="font-mono text-gray-700 bg-[#F0F3F7] px-2 py-0.5 rounded">
                      Resi: {order.resiNumber}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailOrder(order)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#03AC0E] hover:bg-[#EBFFEF] transition-colors cursor-pointer"
                  >
                    Lihat Detail Transaksi
                  </button>

                  {order.status !== "Dibatalkan" && (
                    <button
                      type="button"
                      onClick={() => setTrackingOrder(order)}
                      className="px-3.5 py-2 rounded-xl border border-gray-300 hover:border-[#03AC0E] hover:text-[#03AC0E] text-xs font-bold text-gray-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      Lacak Pengiriman
                    </button>
                  )}

                  {order.status === "Menunggu Pembayaran" && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "Diproses")}
                        className="px-4 py-2 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white text-xs font-extrabold shadow-sm cursor-pointer"
                      >
                        Bayar Sekarang
                      </button>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "Dibatalkan")}
                        className="px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 text-xs font-bold cursor-pointer"
                      >
                        Batalkan
                      </button>
                    </>
                  )}

                  {order.status === "Dikirim" && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, "Selesai")}
                      className="px-4 py-2 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white text-xs font-extrabold shadow-sm cursor-pointer"
                    >
                      Pesanan Diterima
                    </button>
                  )}

                  {(order.status === "Selesai" ||
                    order.status === "Dibatalkan") && (
                    <button
                      type="button"
                      onClick={() => handleBuyAgain(order)}
                      className="px-4 py-2 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Beli Lagi
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* MODAL: Lacak Pengiriman (Tracking Timeline) */}
      {trackingOrder && (
        <div
          onClick={() => setTrackingOrder(null)}
          className="fixed inset-0 z-[85] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl w-full max-w-lg max-h-[88vh] flex flex-col shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                  Lacak Pengiriman
                </h2>
                <p className="text-xs text-gray-500">
                  {trackingOrder.shippingMethod.courier}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTrackingOrder(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-5">
              {/* Resi & Status Card */}
              <div className="p-4 rounded-xl bg-[#F0F3F7] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] text-gray-500">Nomor Resi</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-mono font-extrabold text-sm text-gray-900">
                      {trackingOrder.resiNumber || "Menunggu kurir pick-up"}
                    </span>
                    {trackingOrder.resiNumber && (
                      <button
                        type="button"
                        onClick={() =>
                          showToast("Nomor resi disalin!", "info")
                        }
                        className="text-[#03AC0E]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full border text-xs font-extrabold ${getStatusBadgeStyle(
                    trackingOrder.status
                  )}`}
                >
                  {trackingOrder.status}
                </span>
              </div>

              {/* Destination */}
              <div className="flex items-start gap-2.5 text-xs text-gray-600 px-1">
                <MapPin className="w-4 h-4 text-[#03AC0E] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-900">
                    Tujuan: {trackingOrder.address.recipientName} (
                    {trackingOrder.address.label})
                  </p>
                  <p className="mt-0.5">
                    {trackingOrder.address.street},{" "}
                    {trackingOrder.address.district},{" "}
                    {trackingOrder.address.city}
                  </p>
                </div>
              </div>

              {/* Timeline Steps */}
              <div className="pt-2 border-t border-gray-100">
                <h3 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-4">
                  Riwayat Perjalanan Paket
                </h3>
                <ol className="relative border-l-2 border-[#B8F1BC] ml-3 space-y-5">
                  {[...trackingOrder.trackingHistory]
                    .reverse()
                    .map((step, idx) => (
                      <li key={`${step.title}-${idx}`} className="ml-5">
                        <span
                          className={`absolute -left-[9px] w-4 h-4 rounded-full flex items-center justify-center ring-4 ring-white ${
                            idx === 0 && step.completed
                              ? "bg-[#03AC0E]"
                              : step.completed
                              ? "bg-emerald-300"
                              : "bg-gray-300"
                          }`}
                        >
                          {step.completed ? (
                            <CheckCircle2 className="w-3 h-3 text-white" />
                          ) : (
                            <Clock className="w-2.5 h-2.5 text-white" />
                          )}
                        </span>
                        <div className="flex items-start justify-between gap-2">
                          <h4
                            className={`text-sm font-extrabold ${
                              idx === 0 ? "text-[#03AC0E]" : "text-gray-900"
                            }`}
                          >
                            {step.title}
                          </h4>
                          <span className="text-[11px] text-gray-400 shrink-0">
                            {step.timestamp}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-0.5">
                          {step.description}
                        </p>
                        <p className="text-[11px] font-semibold text-gray-400 mt-0.5">
                          {step.location}
                        </p>
                      </li>
                    ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Lihat Detail Transaksi */}
      {detailOrder && (
        <div
          onClick={() => setDetailOrder(null)}
          className="fixed inset-0 z-[85] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl w-full max-w-lg max-h-[88vh] flex flex-col shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#03AC0E]" />
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                  Detail Transaksi
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div>
                  <p className="text-xs text-gray-500">Nomor Invoice</p>
                  <p className="font-mono font-bold text-[#03AC0E]">
                    {detailOrder.invoiceNumber}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full border text-xs font-extrabold ${getStatusBadgeStyle(
                    detailOrder.status
                  )}`}
                >
                  {detailOrder.status}
                </span>
              </div>

              <div className="space-y-2.5">
                <p className="font-extrabold text-gray-900">
                  Detail Produk ({detailOrder.store.name})
                </p>
                {detailOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F0F3F7]/70"
                  >
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate">
                        {item.productName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.variantName} • {item.quantity} x{" "}
                        {formatRupiah(item.price)}
                      </p>
                    </div>
                    <p className="font-extrabold text-gray-900 tabular-nums shrink-0">
                      {formatRupiah(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-gray-100 space-y-1.5">
                <p className="font-extrabold text-gray-900">Info Pengiriman</p>
                <p className="text-xs text-gray-600">
                  Kurir: <strong>{detailOrder.shippingMethod.courier}</strong>
                </p>
                <p className="text-xs text-gray-600">
                  Alamat: {detailOrder.address.recipientName} —{" "}
                  {detailOrder.address.street}, {detailOrder.address.district},{" "}
                  {detailOrder.address.city}
                </p>
              </div>

              <div className="pt-3 border-t border-gray-100 space-y-2 text-xs sm:text-sm">
                <p className="font-extrabold text-gray-900">
                  Rincian Pembayaran
                </p>
                <div className="flex justify-between text-gray-600">
                  <span>Metode Pembayaran</span>
                  <span className="font-bold text-gray-900">
                    {detailOrder.paymentMethod.name}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Total Harga Barang</span>
                  <span className="tabular-nums">
                    {formatRupiah(detailOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Total Ongkos Kirim</span>
                  <span className="tabular-nums">
                    {formatRupiah(detailOrder.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Biaya Layanan</span>
                  <span className="tabular-nums">
                    {formatRupiah(detailOrder.serviceFee)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-100 font-extrabold text-base text-gray-900">
                  <span>Total Belanja</span>
                  <span className="text-[#03AC0E] tabular-nums">
                    {formatRupiah(detailOrder.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
