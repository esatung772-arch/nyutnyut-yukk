"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  MapPin,
  Minus,
  Pencil,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Store,
  Trash2,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatRupiah } from "@/lib/format";
import { CartItem, StoreInfo } from "@/types/marketplace";

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    updateCartQty,
    updateCartNote,
    toggleCartItemCheck,
    toggleStoreItemsCheck,
    toggleAllCartItemsCheck,
    removeCartItem,
    removeCheckedCartItems,
  } = useMarketplace();

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // Group items by store
  const groupedByStore = useMemo(() => {
    const map = new Map<string, { store: StoreInfo; items: CartItem[] }>();
    for (const item of cart) {
      const existing = map.get(item.store.id);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(item.store.id, { store: item.store, items: [item] });
      }
    }
    return Array.from(map.values());
  }, [cart]);

  const checkedItems = useMemo(() => cart.filter((i) => i.checked), [cart]);
  const allChecked = cart.length > 0 && checkedItems.length === cart.length;
  const checkedTotalQty = checkedItems.reduce((sum, i) => sum + i.quantity, 0);
  const checkedSubtotal = checkedItems.reduce(
    (sum, i) => sum + i.price * i.quantity,
    0
  );
  const checkedSavings = checkedItems.reduce((sum, i) => {
    if (i.originalPrice && i.originalPrice > i.price) {
      return sum + (i.originalPrice - i.price) * i.quantity;
    }
    return sum;
  }, 0);

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-gray-200/80 shadow-sm p-10 sm:p-14 text-center max-w-lg mx-auto">
          <div className="w-20 h-20 rounded-full bg-[#EBFFEF] text-[#03AC0E] mx-auto flex items-center justify-center mb-5">
            <ShoppingCart className="w-10 h-10" />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
            Wah, keranjang belanjamu masih kosong!
          </h1>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed">
            Yuk, isi dengan produk-produk pilihan dari Flash Sale dan toko
            terpercaya di nyutnyut,YUKK.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white font-extrabold text-sm shadow-sm transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            Mulai Belanja Sekarang
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-5 sm:py-7 pb-28 lg:pb-10">
      <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 mb-5">
        Keranjang Belanja
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Cart Items Grouped by Store */}
        <div className="lg:col-span-8 space-y-4">
          {/* Select All Bar */}
          <div className="bg-white rounded-2xl border border-gray-200/80 px-4 sm:px-5 py-3.5 shadow-sm flex items-center justify-between">
            <label className="inline-flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allChecked}
                onChange={(e) => toggleAllCartItemsCheck(e.target.checked)}
                className="w-4 h-4 rounded accent-[#03AC0E] cursor-pointer"
              />
              <span className="text-sm font-bold text-gray-800">
                Pilih Semua ({cart.length})
              </span>
            </label>

            {checkedItems.length > 0 && (
              <button
                type="button"
                onClick={removeCheckedCartItems}
                className="text-xs sm:text-sm font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
              >
                Hapus ({checkedItems.length})
              </button>
            )}
          </div>

          {/* Store Groups */}
          {groupedByStore.map(({ store, items }) => {
            const storeAllChecked = items.every((i) => i.checked);
            return (
              <div
                key={store.id}
                className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden"
              >
                {/* Store Header */}
                <div className="px-4 sm:px-5 py-3.5 bg-[#F9FAFB] border-b border-gray-100 flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={storeAllChecked}
                    onChange={(e) =>
                      toggleStoreItemsCheck(store.id, e.target.checked)
                    }
                    className="w-4 h-4 rounded accent-[#03AC0E] cursor-pointer"
                  />
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="w-6 h-6 rounded-lg text-white flex items-center justify-center shrink-0"
                      style={{ backgroundColor: store.avatarColor }}
                    >
                      <Store className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-extrabold text-sm text-gray-900 truncate">
                      {store.name}
                    </span>
                    {store.badge === "Official Store" && (
                      <BadgeCheck className="w-4 h-4 text-purple-600 shrink-0" />
                    )}
                    <span className="hidden sm:inline-flex items-center gap-0.5 text-xs text-gray-500 ml-1">
                      <MapPin className="w-3 h-3 text-[#03AC0E]" />
                      {store.city}
                    </span>
                  </div>
                </div>

                {/* Store Items */}
                <div className="divide-y divide-gray-100">
                  {items.map((item) => {
                    const isEditingNote = editingNoteId === item.id;
                    return (
                      <div key={item.id} className="p-4 sm:p-5 space-y-3">
                        <div className="flex items-start gap-3 sm:gap-4">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => toggleCartItemCheck(item.id)}
                            className="w-4 h-4 mt-1 rounded accent-[#03AC0E] cursor-pointer shrink-0"
                          />

                          <Link
                            href={`/product/${item.productId}`}
                            className="w-20 h-20 rounded-xl overflow-hidden bg-[#F0F3F7] shrink-0 border border-gray-100"
                          >
                            <img
                              src={item.image}
                              alt={item.productName}
                              className="w-full h-full object-cover"
                            />
                          </Link>

                          <div className="flex-1 min-w-0">
                            <Link
                              href={`/product/${item.productId}`}
                              className="text-sm font-semibold text-gray-900 hover:text-[#03AC0E] line-clamp-2 leading-snug"
                            >
                              {item.productName}
                            </Link>
                            <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-[#F0F3F7] text-[11px] font-semibold text-gray-600">
                              Varian: {item.variantName}
                            </span>

                            <div className="mt-2 flex flex-wrap items-baseline gap-2">
                              <span className="text-base font-extrabold text-gray-900 tabular-nums">
                                {formatRupiah(item.price)}
                              </span>
                              {item.originalPrice &&
                                item.originalPrice > item.price && (
                                  <span className="text-xs text-gray-400 line-through tabular-nums">
                                    {formatRupiah(item.originalPrice)}
                                  </span>
                                )}
                            </div>
                          </div>
                        </div>

                        {/* Bottom Controls: Note, Trash, Qty Stepper */}
                        <div className="pl-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex-1">
                            {isEditingNote ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  autoFocus
                                  value={item.note}
                                  onChange={(e) =>
                                    updateCartNote(item.id, e.target.value)
                                  }
                                  onBlur={() => setEditingNoteId(null)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") setEditingNoteId(null);
                                  }}
                                  placeholder="Tulis catatan untuk penjual..."
                                  className="w-full max-w-xs h-8 px-2.5 rounded-lg border border-[#03AC0E] text-xs focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => setEditingNoteId(null)}
                                  className="text-xs font-bold text-[#03AC0E]"
                                >
                                  Simpan
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setEditingNoteId(item.id)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#03AC0E] hover:underline cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>
                                  {item.note
                                    ? `Catatan: "${item.note}"`
                                    : "Tulis Catatan"}
                                </span>
                              </button>
                            )}
                          </div>

                          <div className="flex items-center justify-end gap-3">
                            <button
                              type="button"
                              aria-label="Hapus barang"
                              onClick={() => removeCartItem(item.id)}
                              className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                            <div className="inline-flex items-center rounded-xl border border-gray-300 bg-white overflow-hidden">
                              <button
                                type="button"
                                aria-label="Kurangi"
                                disabled={item.quantity <= 1}
                                onClick={() =>
                                  updateCartQty(item.id, item.quantity - 1)
                                }
                                className="w-8 h-8 flex items-center justify-center text-[#03AC0E] hover:bg-[#EBFFEF] disabled:text-gray-300 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-10 text-center text-xs font-bold text-gray-900 tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Tambah"
                                disabled={item.quantity >= item.maxStock}
                                onClick={() =>
                                  updateCartQty(item.id, item.quantity + 1)
                                }
                                className="w-8 h-8 flex items-center justify-center text-[#03AC0E] hover:bg-[#EBFFEF] disabled:text-gray-300 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* RIGHT: Ringkasan Belanja */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28">
          <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-md space-y-4">
            <h2 className="text-base font-extrabold text-gray-900">
              Ringkasan Belanja
            </h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-gray-600">
                <span>Total Harga ({checkedTotalQty} barang)</span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  {formatRupiah(checkedSubtotal)}
                </span>
              </div>
              {checkedSavings > 0 && (
                <div className="flex items-center justify-between text-[#03AC0E]">
                  <span>Total Diskon Barang</span>
                  <span className="font-bold tabular-nums">
                    -{formatRupiah(checkedSavings)}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
              <span className="text-base font-extrabold text-gray-900">
                Total Harga
              </span>
              <span className="text-xl font-extrabold text-gray-900 tabular-nums">
                {formatRupiah(checkedSubtotal)}
              </span>
            </div>

            <button
              type="button"
              disabled={checkedItems.length === 0}
              onClick={() => router.push("/checkout")}
              className="w-full h-12 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] disabled:bg-gray-300 text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer"
            >
              Beli ({checkedTotalQty})
            </button>

            <p className="text-[11px] text-gray-400 text-center">
              Ongkos kirim dan metode pembayaran dipilih di halaman berikutnya.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
