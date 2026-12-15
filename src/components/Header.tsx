"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  ChevronRight,
  Home,
  LogIn,
  LogOut,
  MapPin,
  Package,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { APP_NAME, CATEGORIES, formatRupiah } from "@/lib/format";
import { FALLBACK_PRODUCT_IMAGE } from "@/components/ProductCard";

const POPULAR_SEARCHES = [
  "Headphone ANC",
  "Kopi Gayo",
  "Sneakers Lari",
  "Air Fryer",
  "Keyboard Mechanical",
  "Matcha Uji",
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    products,
    orders,
    cartCount,
    notifications,
    addresses,
    user,
    searchQuery,
    setSearchQuery,
    setSelectedCategory,
    markAllNotificationsRead,
    loginUser,
    logoutUser,
  } = useMarketplace();

  const [inputValue, setInputValue] = useState(searchQuery);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Auth modal form state
  const [authName, setAuthName] = useState("Rizky Pratama");
  const [authEmail, setAuthEmail] = useState("rizky.pratama@nyutnyut.id");
  const [authPhone, setAuthPhone] = useState("0812-8890-4421");

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowAutocomplete(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifMenu(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const primaryAddress =
    addresses.find((a) => a.isPrimary) || addresses[0] || null;
  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const sellerPendingCount = orders.filter(
    (o) =>
      (o.status === "Diproses" || o.status === "Menunggu Pembayaran") &&
      o.store.isUserStore
  ).length;
  const isSellerMode = pathname?.startsWith("/seller");

  const autocompleteMatches = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.store.name.toLowerCase().includes(q) ||
          p.store.city.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [inputValue, products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(inputValue.trim());
    setSelectedCategory("Semua");
    setShowAutocomplete(false);
    if (pathname !== "/") {
      router.push("/#produk-rekomendasi");
    } else {
      const el = document.getElementById("produk-rekomendasi");
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handlePickSuggestion = (text: string) => {
    setInputValue(text);
    setSearchQuery(text);
    setSelectedCategory("Semua");
    setShowAutocomplete(false);
    if (pathname !== "/") {
      router.push("/#produk-rekomendasi");
    } else {
      const el = document.getElementById("produk-rekomendasi");
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginUser(authName, authEmail, authPhone);
    setShowAuthModal(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200/90 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
        {/* Top Utility Strip (Desktop) */}
        <div className="hidden md:block bg-[#F0F3F7] border-b border-gray-200/70 text-xs text-gray-600">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 h-8 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-medium text-gray-700">
                <Sparkles className="w-3.5 h-3.5 text-[#03AC0E]" />
                Gratis Ongkir & Cashback setiap hari di {APP_NAME}
              </span>
              {primaryAddress && (
                <span className="inline-flex items-center gap-1 text-gray-500">
                  <MapPin className="w-3.5 h-3.5 text-[#03AC0E]" />
                  Dikirim ke{" "}
                  <strong className="text-gray-700">
                    {primaryAddress.label} ({primaryAddress.city})
                  </strong>
                </span>
              )}
            </div>
            <div className="flex items-center gap-5">
              <Link
                href="/orders"
                className="hover:text-[#03AC0E] transition-colors font-medium"
              >
                Lacak Pesanan
              </Link>
              <Link
                href="/seller"
                className="hover:text-[#03AC0E] transition-colors font-medium"
              >
                Mulai Berjualan
              </Link>
              <Link
                href="/#flash-sale"
                className="text-[#03AC0E] font-semibold hover:underline"
              >
                Kejar Diskon
              </Link>
            </div>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 h-16 md:h-[72px] flex items-center gap-2.5 sm:gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("Semua");
            }}
            className="flex items-center gap-2 shrink-0 group"
          >
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-[#03AC0E] to-[#02840B] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <ShoppingBag className="w-5 h-5 text-white stroke-[2.4]" />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="text-lg md:text-xl font-extrabold tracking-tight text-[#03AC0E]">
                nyutnyut<span className="text-gray-900">,YUKK</span>
              </span>
              <span className="text-[10px] font-medium text-gray-500 tracking-wide">
                Marketplace Modern Indonesia
              </span>
            </div>
          </Link>

          {/* Search Bar with Live Autocomplete */}
          <div ref={searchRef} className="relative flex-1 max-w-2xl">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 md:w-[18px] md:h-[18px] text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={inputValue}
                onFocus={() => setShowAutocomplete(true)}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  setShowAutocomplete(true);
                  if (e.target.value === "") {
                    setSearchQuery("");
                  }
                }}
                placeholder="Cari di nyutnyut,YUKK (cth: Headphone, Kopi Gayo, Sneakers)..."
                className="w-full h-10 md:h-11 pl-10 pr-10 rounded-xl border border-gray-300 bg-white text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#03AC0E] focus:ring-2 focus:ring-[#03AC0E]/15 transition-all"
              />
              {inputValue && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => {
                    setInputValue("");
                    setSearchQuery("");
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </form>

            {/* Autocomplete Dropdown */}
            {showAutocomplete && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden z-50">
                {inputValue.trim() ? (
                  <div className="p-3">
                    {autocompleteMatches.length > 0 ? (
                      <>
                        <div className="flex items-center justify-between px-2 pb-2 text-xs font-semibold text-gray-500">
                          <span>Hasil cepat untuk &ldquo;{inputValue}&rdquo;</span>
                          <button
                            type="button"
                            onClick={() => handlePickSuggestion(inputValue.trim())}
                            className="text-[#03AC0E] hover:underline"
                          >
                            Lihat semua
                          </button>
                        </div>
                        <div className="divide-y divide-gray-100">
                          {autocompleteMatches.map((item) => (
                            <Link
                              key={item.id}
                              href={`/product/${item.id}`}
                              onClick={() => setShowAutocomplete(false)}
                              className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#F0F3F7] transition-colors"
                            >
                              <img
                                src={item.images[0] || FALLBACK_PRODUCT_IMAGE}
                                alt={item.name}
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                                }}
                                className="w-11 h-11 rounded-lg object-cover bg-gray-100 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-gray-800 truncate">
                                  {item.name}
                                </p>
                                <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                                  <span className="font-bold text-[#03AC0E] tabular-nums">
                                    {formatRupiah(item.price)}
                                  </span>
                                  <span>•</span>
                                  <span className="truncate">{item.store.city}</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                            </Link>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="py-6 text-center text-sm text-gray-500">
                        Tidak ditemukan produk untuk{" "}
                        <strong className="text-gray-700">
                          &ldquo;{inputValue}&rdquo;
                        </strong>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 space-y-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5">
                        <TrendingUp className="w-3.5 h-3.5 text-[#03AC0E]" />
                        Pencarian Populer
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {POPULAR_SEARCHES.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => handlePickSuggestion(term)}
                            className="px-3 py-1.5 text-xs font-medium rounded-full bg-[#F0F3F7] text-gray-700 hover:bg-[#EBFFEF] hover:text-[#03AC0E] transition-colors"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="border-t border-gray-100 pt-3">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                        Kategori Cepat
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {CATEGORIES.map((cat) => (
                          <button
                            key={cat.name}
                            type="button"
                            onClick={() => {
                              setSelectedCategory(cat.name);
                              setSearchQuery("");
                              setInputValue("");
                              setShowAutocomplete(false);
                              if (pathname !== "/") router.push("/#produk-rekomendasi");
                            }}
                            className="text-left px-2.5 py-2 rounded-lg text-xs font-medium text-gray-700 hover:bg-[#EBFFEF] hover:text-[#03AC0E] transition-colors"
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Cart */}
            <Link
              href="/cart"
              aria-label="Keranjang Belanja"
              className="relative p-2.5 rounded-xl text-gray-700 hover:bg-[#F0F3F7] hover:text-[#03AC0E] transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center shadow-sm tabular-nums">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                aria-label="Notifikasi"
                onClick={() => setShowNotifMenu((prev) => !prev)}
                className="relative p-2.5 rounded-xl text-gray-700 hover:bg-[#F0F3F7] hover:text-[#03AC0E] transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#03AC0E] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 top-[calc(100%+8px)] w-80 sm:w-96 bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-bold text-sm text-gray-900">
                      Notifikasi
                    </h3>
                    {unreadNotifCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#03AC0E] hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Tandai dibaca
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-sm text-gray-500">
                        Belum ada notifikasi baru.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.link || "/orders"}
                          onClick={() => setShowNotifMenu(false)}
                          className={`block px-4 py-3 hover:bg-[#F0F3F7] transition-colors ${
                            !n.read ? "bg-[#EBFFEF]/50" : ""
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-gray-900">
                              {n.title}
                            </p>
                            <span className="text-[11px] text-gray-400 shrink-0">
                              {n.timestamp}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                            {n.message}
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden lg:block h-6 w-px bg-gray-200 mx-1" />

            {/* Seller Mode Toggle ("Toko Saya") */}
            <Link
              href={isSellerMode ? "/" : "/seller"}
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                isSellerMode
                  ? "bg-[#03AC0E] text-white border-[#03AC0E] shadow-sm hover:bg-[#028E0B]"
                  : "bg-[#EBFFEF] text-[#03AC0E] border-[#B8F1BC] hover:bg-[#03AC0E] hover:text-white"
              }`}
            >
              <Store className="w-4 h-4" />
              <span>{isSellerMode ? "Mode Pembeli" : "Toko Saya"}</span>
              {!isSellerMode && sellerPendingCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] leading-none">
                  {sellerPendingCount}
                </span>
              )}
            </Link>

            {/* Auth / Profile */}
            <div ref={profileRef} className="relative">
              {user.isLoggedIn ? (
                <button
                  type="button"
                  onClick={() => setShowProfileMenu((prev) => !prev)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-xl hover:bg-[#F0F3F7] transition-colors border border-transparent hover:border-gray-200"
                >
                  <div className="w-8 h-8 rounded-full bg-[#03AC0E] text-white text-xs font-bold flex items-center justify-center shadow-sm">
                    {user.avatarInitials}
                  </div>
                  <div className="hidden lg:flex flex-col items-start leading-tight">
                    <span className="text-xs font-bold text-gray-800 max-w-[100px] truncate">
                      {user.name}
                    </span>
                    <span className="text-[10px] font-semibold text-[#03AC0E]">
                      Member {user.memberTier}
                    </span>
                  </div>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAuthModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white text-xs font-bold shadow-sm transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Masuk</span>
                </button>
              )}

              {showProfileMenu && user.isLoggedIn && (
                <div className="absolute right-0 top-[calc(100%+8px)] w-64 bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden z-50">
                  <div className="p-4 bg-gradient-to-r from-[#EBFFEF] to-white border-b border-gray-100">
                    <p className="font-bold text-sm text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#03AC0E] text-white">
                      Member {user.memberTier}
                    </span>
                  </div>
                  <div className="p-2 space-y-0.5 text-sm">
                    <Link
                      href="/orders"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-gray-700 hover:bg-[#F0F3F7] font-medium"
                    >
                      <Package className="w-4 h-4 text-[#03AC0E]" />
                      Pesanan Saya
                    </Link>
                    <Link
                      href="/seller"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-gray-700 hover:bg-[#F0F3F7] font-medium"
                    >
                      <Store className="w-4 h-4 text-[#03AC0E]" />
                      Dashboard Toko Saya
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        setShowAuthModal(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-gray-700 hover:bg-[#F0F3F7] font-medium"
                    >
                      <User className="w-4 h-4 text-gray-500" />
                      Ganti Akun / Profil
                    </button>
                    <div className="border-t border-gray-100 my-1" />
                    <button
                      type="button"
                      onClick={() => {
                        logoutUser();
                        setShowProfileMenu(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      Keluar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 px-2 py-1.5 flex items-center justify-around shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold ${
            pathname === "/" ? "text-[#03AC0E]" : "text-gray-500"
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Beranda</span>
        </Link>
        <Link
          href="/cart"
          className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold ${
            pathname === "/cart" ? "text-[#03AC0E]" : "text-gray-500"
          }`}
        >
          <ShoppingCart className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute top-0 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
              {cartCount}
            </span>
          )}
          <span>Keranjang</span>
        </Link>
        <Link
          href="/orders"
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold ${
            pathname === "/orders" ? "text-[#03AC0E]" : "text-gray-500"
          }`}
        >
          <Package className="w-5 h-5" />
          <span>Pesanan</span>
        </Link>
        <Link
          href="/seller"
          className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold ${
            isSellerMode ? "text-[#03AC0E]" : "text-gray-500"
          }`}
        >
          <Store className="w-5 h-5" />
          {sellerPendingCount > 0 && (
            <span className="absolute top-0 right-1.5 w-2 h-2 rounded-full bg-red-500" />
          )}
          <span>Toko Saya</span>
        </Link>
      </nav>

      {/* Auth / Switch Account Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-gray-900">
                  Masuk ke {APP_NAME}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Belanja makin cepat dengan akun tersimpan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E] focus:ring-2 focus:ring-[#03AC0E]/15"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E] focus:ring-2 focus:ring-[#03AC0E]/15"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Nomor HP
                </label>
                <input
                  type="text"
                  required
                  value={authPhone}
                  onChange={(e) => setAuthPhone(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03AC0E] focus:ring-2 focus:ring-[#03AC0E]/15"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#03AC0E] hover:bg-[#028E0B] text-white font-bold text-sm shadow-sm transition-colors"
              >
                Simpan & Masuk
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
