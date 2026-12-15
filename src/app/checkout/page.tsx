"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  MapPin,
  Plus,
  QrCode,
  ShieldCheck,
  Store,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import {
  formatRupiah,
  PAYMENT_OPTIONS,
  PaymentOption,
  SERVICE_FEE,
  SHIPPING_OPTIONS,
} from "@/lib/format";
import {
  CartItem,
  Order,
  OrderStatus,
  ShippingMethodId,
  StoreInfo,
} from "@/types/marketplace";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    addresses,
    user,
    selectPrimaryAddress,
    addAddress,
    createOrders,
    showToast,
  } = useMarketplace();

  const checkoutItems = useMemo(() => cart.filter((i) => i.checked), [cart]);

  const groupedByStore = useMemo(() => {
    const map = new Map<string, { store: StoreInfo; items: CartItem[] }>();
    for (const item of checkoutItems) {
      const existing = map.get(item.store.id);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(item.store.id, { store: item.store, items: [item] });
      }
    }
    return Array.from(map.values());
  }, [checkoutItems]);

  const primaryAddress =
    addresses.find((a) => a.isPrimary) || addresses[0] || null;

  // Per-store shipping choice (defaults to 'reguler')
  const [storeShipping, setStoreShipping] = useState<
    Record<string, ShippingMethodId>
  >({});

  // Address modal state
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Rumah Baru");
  const [addrRecipient, setAddrRecipient] = useState(user.name);
  const [addrPhone, setAddrPhone] = useState(user.phone);
  const [addrStreet, setAddrStreet] = useState("");
  const [addrDistrict, setAddrDistrict] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrProvince, setAddrProvince] = useState("");
  const [addrPostal, setAddrPostal] = useState("");

  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<PaymentOption>(
    PAYMENT_OPTIONS[0]
  );
  const [paymentStep, setPaymentStep] = useState<"select" | "confirm">(
    "select"
  );
  const [isProcessing, setIsProcessing] = useState(false);

  const getStoreShippingOption = (storeId: string) => {
    const methodId = storeShipping[storeId] || "reguler";
    return (
      SHIPPING_OPTIONS.find((s) => s.id === methodId) || SHIPPING_OPTIONS[0]
    );
  };

  const totalProductsPrice = useMemo(
    () => checkoutItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [checkoutItems]
  );

  const totalShippingCost = useMemo(
    () =>
      groupedByStore.reduce(
        (sum, group) => sum + getStoreShippingOption(group.store.id).price,
        0
      ),
    [groupedByStore, storeShipping]
  );

  const totalQty = useMemo(
    () => checkoutItems.reduce((sum, i) => sum + i.quantity, 0),
    [checkoutItems]
  );

  const grandTotal = totalProductsPrice + totalShippingCost + SERVICE_FEE;

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrStreet.trim() || !addrCity.trim()) return;
    addAddress({
      label: addrLabel.trim() || "Alamat Lain",
      recipientName: addrRecipient.trim() || user.name,
      phone: addrPhone.trim() || user.phone,
      street: addrStreet.trim(),
      district: addrDistrict.trim() || "Pusat",
      city: addrCity.trim(),
      province: addrProvince.trim() || "Indonesia",
      postalCode: addrPostal.trim() || "10110",
      isPrimary: true,
    });
    setAddrStreet("");
    setAddrDistrict("");
    setAddrCity("");
    setAddrProvince("");
    setAddrPostal("");
    setShowAddAddressForm(false);
    setShowAddressModal(false);
  };

  const handleFinalizeOrder = async (orderStatus: OrderStatus) => {
    if (!primaryAddress || groupedByStore.length === 0) return;
    setIsProcessing(true);

    const now = new Date();
    const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, "");
    const timeLabel = `${new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(now)} WIB`;

    const generatedOrders: Order[] = groupedByStore.map((group, idx) => {
      const shipping = getStoreShippingOption(group.store.id);
      const subtotal = group.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const feeShare = idx === 0 ? SERVICE_FEE : 0;
      const randomNum = Math.floor(100000 + Math.random() * 899999);
      const vaCode =
        selectedPayment.category === "Virtual Account"
          ? `${selectedPayment.codePrefix}${Math.floor(1000000000 + Math.random() * 8999999999)}`
          : undefined;

      const history = [
        {
          title: "Pesanan Dibuat",
          description: `Pesanan berhasil dibuat menggunakan ${selectedPayment.name}`,
          timestamp: timeLabel,
          location: "Sistem nyutnyut,YUKK",
          completed: true,
        },
      ];

      if (orderStatus === "Diproses") {
        history.push(
          {
            title: "Pembayaran Terverifikasi",
            description: `Pembayaran via ${selectedPayment.name} telah dikonfirmasi otomatis`,
            timestamp: timeLabel,
            location: "Sistem Pembayaran",
            completed: true,
          },
          {
            title: "Diteruskan ke Penjual",
            description: `Menunggu ${group.store.name} menyiapkan & mengirim barang`,
            timestamp: timeLabel,
            location: group.store.city,
            completed: true,
          }
        );
      }

      return {
        id: `ord-${Date.now()}-${idx}`,
        invoiceNumber: `INV/${dateStamp}/NYT/${randomNum}`,
        createdAt: now.toISOString(),
        status: orderStatus,
        store: group.store,
        buyerName: user.name,
        items: group.items.map((it) => ({
          productId: it.productId,
          productName: it.productName,
          variantId: it.variantId,
          variantName: it.variantName,
          image: it.image,
          price: it.price,
          quantity: it.quantity,
          note: it.note || undefined,
        })),
        address: primaryAddress,
        shippingMethod: shipping,
        paymentMethod: {
          id: selectedPayment.id,
          category: selectedPayment.category,
          name: selectedPayment.name,
          code: vaCode,
        },
        subtotal,
        shippingCost: shipping.price,
        serviceFee: feeShare,
        totalAmount: subtotal + shipping.price + feeShare,
        trackingHistory: history,
      };
    });

    const ok = await createOrders(generatedOrders);
    setIsProcessing(false);
    if (ok) {
      setShowPaymentModal(false);
      showToast(
        orderStatus === "Diproses"
          ? "Pembayaran berhasil! Pesananmu sedang diproses."
          : "Pesanan dibuat! Selesaikan pembayaran di Riwayat Pesanan.",
        "success"
      );
      router.push("/orders");
    }
  };

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-14 text-center">
        <div className="bg-white rounded-3xl border border-gray-200 p-10 max-w-md mx-auto shadow-sm">
          <h1 className="text-xl font-extrabold text-gray-900">
            Belum Ada Barang yang Dipilih
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Pilih minimal 1 barang di keranjang untuk melanjutkan proses
            checkout.
          </p>
          <div className="flex justify-center gap-3 mt-6">
            <Link
              href="/cart"
              className="px-5 py-2.5 rounded-xl bg-[#03AC0E] text-white text-sm font-bold"
            >
              Ke Keranjang
            </Link>
            <Link
              href="/"
              className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-sm font-bold"
            >
              Belanja Lagi
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const paymentCategories: ("Virtual Account" | "E-Wallet" | "QRIS")[] = [
    "Virtual Account",
    "E-Wallet",
    "QRIS",
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-5 sm:py-7 pb-24 lg:pb-10">
      <div className="flex items-center gap-3 mb-5">
        <Link
          href="/cart"
          className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-[#03AC0E]"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
          Checkout & Pengiriman
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-8 space-y-5">
          {/* 1. Alamat Pengiriman */}
          <section className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100">
              <h2 className="text-sm sm:text-base font-extrabold text-gray-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#03AC0E]" />
                Alamat Pengiriman
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowAddAddressForm(false);
                  setShowAddressModal(true);
                }}
                className="px-3 py-1.5 rounded-xl border border-gray-300 hover:border-[#03AC0E] hover:text-[#03AC0E] text-xs font-bold text-gray-700 transition-colors cursor-pointer"
              >
                Pilih Alamat Lain
              </button>
            </div>

            {primaryAddress && (
              <div className="pt-3.5 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[#EBFFEF] text-[#03AC0E] text-[11px] font-extrabold">
                    {primaryAddress.label}
                  </span>
                  <span className="text-sm font-extrabold text-gray-900">
                    {primaryAddress.recipientName}
                  </span>
                  <span className="text-xs text-gray-500">
                    ({primaryAddress.phone})
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {primaryAddress.street}, Kec. {primaryAddress.district},{" "}
                  {primaryAddress.city}, {primaryAddress.province}{" "}
                  {primaryAddress.postalCode}
                </p>
              </div>
            )}
          </section>

          {/* 2. Daftar Pesanan & Kurir per Toko */}
          <div className="space-y-4">
            {groupedByStore.map(({ store, items }, idx) => {
              const selectedShipping = getStoreShippingOption(store.id);
              const storeItemsSubtotal = items.reduce(
                (s, it) => s + it.price * it.quantity,
                0
              );
              return (
                <section
                  key={store.id}
                  className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden"
                >
                  <div className="px-5 py-3.5 bg-[#F9FAFB] border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-400">
                        Pesanan {idx + 1}
                      </span>
                      <span className="text-gray-300">•</span>
                      <Store className="w-4 h-4 text-[#03AC0E]" />
                      <span className="text-sm font-extrabold text-gray-900">
                        {store.name}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">{store.city}</span>
                  </div>

                  {/* Items */}
                  <div className="divide-y divide-gray-100 px-5">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="py-4 flex items-start gap-3.5"
                      >
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="w-16 h-16 rounded-xl object-cover bg-[#F0F3F7] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 line-clamp-2">
                            {item.productName}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Varian: {item.variantName} • {item.quantity} barang
                          </p>
                          {item.note && (
                            <p className="text-xs text-[#03AC0E] mt-1 bg-[#EBFFEF] inline-block px-2 py-0.5 rounded-md">
                              Catatan: {item.note}
                            </p>
                          )}
                        </div>
                        <p className="text-sm font-extrabold text-gray-900 tabular-nums shrink-0">
                          {formatRupiah(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Shipping Selector Dropdown */}
                  <div className="px-5 py-4 bg-[#F0F3F7]/50 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <Truck className="w-5 h-5 text-[#03AC0E] mt-0.5 shrink-0" />
                      <div>
                        <label
                          htmlFor={`ship-${store.id}`}
                          className="block text-xs font-extrabold text-gray-800 mb-1"
                        >
                          Pilih Pengiriman
                        </label>
                        <select
                          id={`ship-${store.id}`}
                          value={selectedShipping.id}
                          onChange={(e) =>
                            setStoreShipping((prev) => ({
                              ...prev,
                              [store.id]: e.target.value as ShippingMethodId,
                            }))
                          }
                          className="h-10 px-3 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm font-bold text-gray-800 focus:outline-none focus:border-[#03AC0E]"
                        >
                          {SHIPPING_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label} ({opt.courier}) —{" "}
                              {formatRupiah(opt.price)}
                            </option>
                          ))}
                        </select>
                        <p className="text-[11px] text-gray-500 mt-1">
                          {selectedShipping.eta} • {selectedShipping.description}
                        </p>
                      </div>
                    </div>

                    <div className="sm:text-right border-t sm:border-t-0 pt-2.5 sm:pt-0 border-gray-200">
                      <p className="text-xs text-gray-500">Subtotal Toko</p>
                      <p className="text-base font-extrabold text-gray-900 tabular-nums">
                        {formatRupiah(
                          storeItemsSubtotal + selectedShipping.price
                        )}
                      </p>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Ringkasan Tagihan & Payment Button */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
          {/* Selected Payment Method Preview */}
          <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-extrabold text-gray-900">
                Metode Pembayaran
              </h2>
              <button
                type="button"
                onClick={() => {
                  setPaymentStep("select");
                  setShowPaymentModal(true);
                }}
                className="text-xs font-bold text-[#03AC0E] hover:underline cursor-pointer"
              >
                Ubah
              </button>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F0F3F7]/70 border border-gray-200/70">
              <span
                className={`px-2 py-1 rounded-lg text-[10px] font-extrabold shrink-0 ${selectedPayment.badgeColor}`}
              >
                {selectedPayment.category === "Virtual Account"
                  ? "VA"
                  : selectedPayment.category === "E-Wallet"
                  ? "E-WALLET"
                  : "QRIS"}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-gray-900 truncate">
                  {selectedPayment.name}
                </p>
                <p className="text-[11px] text-gray-500 truncate">
                  {selectedPayment.subtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Ringkasan Tagihan */}
          <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-md space-y-4">
            <h2 className="text-base font-extrabold text-gray-900">
              Ringkasan Tagihan
            </h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-gray-600">
                <span>Total Harga ({totalQty} barang)</span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  {formatRupiah(totalProductsPrice)}
                </span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span>Total Ongkos Kirim</span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  {formatRupiah(totalShippingCost)}
                </span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span>Biaya Layanan</span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  {formatRupiah(SERVICE_FEE)}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
              <span className="text-base font-extrabold text-gray-900">
                Total Tagihan
              </span>
              <span className="text-xl font-extrabold text-[#03AC0E] tabular-nums">
                {formatRupiah(grandTotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setPaymentStep("select");
                setShowPaymentModal(true);
              }}
              className="w-full h-12 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white font-extrabold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Bayar Sekarang</span>
            </button>
          </div>
        </aside>
      </div>

      {/* MODAL: Pilih / Tambah Alamat */}
      {showAddressModal && (
        <div className="fixed inset-0 z-[85] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                {showAddAddressForm
                  ? "Tambah Alamat Pengiriman"
                  : "Pilih Alamat Pengiriman"}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddressModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-3">
              {!showAddAddressForm ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowAddAddressForm(true)}
                    className="w-full py-3 rounded-xl border-2 border-dashed border-[#03AC0E] text-[#03AC0E] hover:bg-[#EBFFEF] text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Alamat Baru
                  </button>

                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      onClick={() => {
                        selectPrimaryAddress(addr.id);
                        setShowAddressModal(false);
                      }}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        addr.isPrimary
                          ? "border-[#03AC0E] bg-[#EBFFEF]/50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-[#03AC0E] bg-white px-2 py-0.5 rounded-md border border-[#B8F1BC]">
                            {addr.label}
                          </span>
                          <span className="text-sm font-extrabold text-gray-900">
                            {addr.recipientName}
                          </span>
                        </div>
                        {addr.isPrimary && (
                          <Check className="w-5 h-5 text-[#03AC0E]" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{addr.phone}</p>
                      <p className="text-xs text-gray-700 mt-1.5 leading-relaxed">
                        {addr.street}, Kec. {addr.district}, {addr.city},{" "}
                        {addr.province} {addr.postalCode}
                      </p>
                    </div>
                  ))}
                </>
              ) : (
                <form onSubmit={handleSaveNewAddress} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Label Alamat
                      </label>
                      <input
                        type="text"
                        required
                        value={addrLabel}
                        onChange={(e) => setAddrLabel(e.target.value)}
                        placeholder="Rumah / Kantor / Kost"
                        className="w-full h-10 px-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Nama Penerima
                      </label>
                      <input
                        type="text"
                        required
                        value={addrRecipient}
                        onChange={(e) => setAddrRecipient(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Nomor Telepon
                    </label>
                    <input
                      type="text"
                      required
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Alamat Lengkap (Jalan, No. Rumah, RT/RW)
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      placeholder="Jl. Merdeka No. 12..."
                      className="w-full p-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Kecamatan
                      </label>
                      <input
                        type="text"
                        required
                        value={addrDistrict}
                        onChange={(e) => setAddrDistrict(e.target.value)}
                        placeholder="Tebet"
                        className="w-full h-10 px-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Kota / Kabupaten
                      </label>
                      <input
                        type="text"
                        required
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        placeholder="Jakarta Selatan"
                        className="w-full h-10 px-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Provinsi
                      </label>
                      <input
                        type="text"
                        required
                        value={addrProvince}
                        onChange={(e) => setAddrProvince(e.target.value)}
                        placeholder="DKI Jakarta"
                        className="w-full h-10 px-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Kode Pos
                      </label>
                      <input
                        type="text"
                        required
                        value={addrPostal}
                        onChange={(e) => setAddrPostal(e.target.value)}
                        placeholder="12810"
                        className="w-full h-10 px-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E]"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddAddressForm(false)}
                      className="flex-1 h-11 rounded-xl border border-gray-300 text-gray-700 font-bold text-sm"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 h-11 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white font-bold text-sm"
                    >
                      Simpan & Pakai
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Pilih Metode Pembayaran & Konfirmasi */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-[85] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                  {paymentStep === "select"
                    ? "Pilih Metode Pembayaran"
                    : "Selesaikan Pembayaran"}
                </h2>
                <p className="text-xs text-gray-500">
                  Total Tagihan:{" "}
                  <strong className="text-[#03AC0E] tabular-nums">
                    {formatRupiah(grandTotal)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {paymentStep === "select" ? (
              <>
                <div className="p-5 overflow-y-auto flex-1 space-y-5">
                  {paymentCategories.map((cat) => {
                    const opts = PAYMENT_OPTIONS.filter(
                      (o) => o.category === cat
                    );
                    return (
                      <div key={cat} className="space-y-2">
                        <h3 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                          {cat === "Virtual Account" && (
                            <Building2 className="w-3.5 h-3.5 text-[#03AC0E]" />
                          )}
                          {cat === "E-Wallet" && (
                            <Wallet className="w-3.5 h-3.5 text-[#03AC0E]" />
                          )}
                          {cat === "QRIS" && (
                            <QrCode className="w-3.5 h-3.5 text-[#03AC0E]" />
                          )}
                          {cat}
                        </h3>
                        <div className="space-y-2">
                          {opts.map((opt) => {
                            const active = selectedPayment.id === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setSelectedPayment(opt)}
                                className={`w-full text-left p-3.5 rounded-xl border-2 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                                  active
                                    ? "border-[#03AC0E] bg-[#EBFFEF]/50"
                                    : "border-gray-200 hover:border-gray-300"
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    className={`px-2 py-1 rounded-lg text-[10px] font-extrabold shrink-0 ${opt.badgeColor}`}
                                  >
                                    {opt.codePrefix}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-gray-900">
                                      {opt.name}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate">
                                      {opt.subtitle}
                                    </p>
                                  </div>
                                </div>
                                <div
                                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                    active
                                      ? "border-[#03AC0E] bg-[#03AC0E]"
                                      : "border-gray-300"
                                  }`}
                                >
                                  {active && (
                                    <Check className="w-3 h-3 text-white stroke-[3]" />
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-4 border-t border-gray-100 bg-gray-50">
                  <button
                    type="button"
                    onClick={() => setPaymentStep("confirm")}
                    className="w-full h-12 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4" />
                    Lanjut dengan {selectedPayment.name}
                  </button>
                </div>
              </>
            ) : (
              <div className="p-6 space-y-5 overflow-y-auto">
                <div className="p-4 rounded-2xl bg-[#F0F3F7] border border-gray-200 space-y-3 text-center">
                  <span
                    className={`inline-block px-3 py-1 rounded-lg text-xs font-extrabold ${selectedPayment.badgeColor}`}
                  >
                    {selectedPayment.name}
                  </span>

                  {selectedPayment.category === "QRIS" ? (
                    <div className="py-2 flex flex-col items-center">
                      <div className="w-40 h-40 rounded-2xl bg-white p-3 border-2 border-gray-200 flex flex-col items-center justify-center shadow-inner">
                        <QrCode className="w-28 h-28 text-gray-900" />
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Scan QRIS di atas dengan GoPay, OVO, DANA, atau m-Banking
                      </p>
                    </div>
                  ) : selectedPayment.category === "Virtual Account" ? (
                    <div className="space-y-1.5">
                      <p className="text-xs text-gray-500">
                        Nomor Virtual Account
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200">
                        <span className="font-mono font-extrabold text-base text-gray-900 tracking-wider">
                          {selectedPayment.codePrefix} 0812 8890 4421
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            showToast("Nomor VA disalin ke clipboard!", "info")
                          }
                          className="text-[#03AC0E] hover:text-[#028E0B]"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-600">
                      Pembayaran instan terhubung ke akun{" "}
                      <strong>{selectedPayment.name}</strong> ({user.phone}).
                    </p>
                  )}

                  <div className="pt-2 border-t border-gray-200/80 flex items-center justify-between text-sm">
                    <span className="text-gray-500">Total Pembayaran</span>
                    <span className="font-extrabold text-lg text-[#03AC0E] tabular-nums">
                      {formatRupiah(grandTotal)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleFinalizeOrder("Diproses")}
                    className="w-full h-12 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] disabled:opacity-60 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {isProcessing
                        ? "Memverifikasi Pembayaran..."
                        : "Konfirmasi & Bayar Sekarang"}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleFinalizeOrder("Menunggu Pembayaran")}
                    className="w-full h-11 rounded-xl border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold text-xs sm:text-sm cursor-pointer"
                  >
                    Simpan sebagai Menunggu Pembayaran
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentStep("select")}
                    className="w-full text-center text-xs font-semibold text-gray-500 hover:text-gray-800 pt-1 cursor-pointer"
                  >
                    ← Ganti Metode Pembayaran
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
