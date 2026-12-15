"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  INITIAL_ADDRESSES,
  INITIAL_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
} from "@/data/seed";
import {
  AppNotification,
  CartItem,
  CategoryName,
  Order,
  OrderStatus,
  Product,
  ProductVariant,
  UserAddress,
  UserProfile,
} from "@/types/marketplace";

interface ToastMessage {
  id: string;
  text: string;
  type: "success" | "info" | "error";
}

interface NewProductPayload {
  name: string;
  category: CategoryName;
  price: number;
  originalPrice?: number;
  stock: number;
  image: string;
  description: string;
  city: string;
  isFlashSale?: boolean;
}

interface MarketplaceContextValue {
  products: Product[];
  orders: Order[];
  cart: CartItem[];
  addresses: UserAddress[];
  notifications: AppNotification[];
  user: UserProfile;
  isLoading: boolean;
  searchQuery: string;
  selectedCategory: CategoryName | "Semua";
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (c: CategoryName | "Semua") => void;
  refreshData: () => Promise<void>;
  // Cart operations
  addToCart: (
    product: Product,
    variant: ProductVariant,
    quantity: number,
    note?: string,
    onlySelectThis?: boolean
  ) => void;
  updateCartQty: (cartItemId: string, qty: number) => void;
  updateCartNote: (cartItemId: string, note: string) => void;
  toggleCartItemCheck: (cartItemId: string) => void;
  toggleStoreItemsCheck: (storeId: string, checked: boolean) => void;
  toggleAllCartItemsCheck: (checked: boolean) => void;
  removeCartItem: (cartItemId: string) => void;
  removeCheckedCartItems: () => void;
  cartCount: number;
  // Address operations
  selectPrimaryAddress: (addressId: string) => void;
  addAddress: (address: Omit<UserAddress, "id">) => void;
  // Order operations
  createOrders: (newOrders: Order[]) => Promise<boolean>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<boolean>;
  // Product / Seller operations
  addSellerProduct: (payload: NewProductPayload) => Promise<Product | null>;
  deleteSellerProduct: (productId: string) => Promise<boolean>;
  addProductReview: (
    productId: string,
    review: { rating: number; comment: string; variantName: string }
  ) => Promise<boolean>;
  // Notifications & Auth
  markAllNotificationsRead: () => void;
  pushNotification: (notif: Omit<AppNotification, "id" | "timestamp" | "read">) => void;
  loginUser: (name: string, email: string, phone: string) => void;
  logoutUser: () => void;
  // Toast
  showToast: (text: string, type?: "success" | "info" | "error") => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | undefined>(
  undefined
);

const STORAGE_KEYS = {
  CART: "nyutnyut_yukk_cart_v1",
  ADDRESSES: "nyutnyut_yukk_addresses_v1",
  NOTIFS: "nyutnyut_yukk_notifs_v1",
  USER: "nyutnyut_yukk_user_v1",
};

const DEFAULT_USER: UserProfile = {
  name: "Rizky Pratama",
  email: "rizky.pratama@nyutnyut.id",
  phone: "0812-8890-4421",
  memberTier: "Gold",
  avatarInitials: "RP",
  isLoggedIn: true,
};

export function MarketplaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [addresses, setAddresses] = useState<UserAddress[]>(INITIAL_ADDRESSES);
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [isLoading, setIsLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    CategoryName | "Semua"
  >("Semua");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (text: string, type: "success" | "info" | "error" = "success") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const pushNotification = useCallback(
    (notif: Omit<AppNotification, "id" | "timestamp" | "read">) => {
      const item: AppNotification = {
        ...notif,
        id: `notif-${Date.now()}`,
        timestamp: "Baru saja",
        read: false,
      };
      setNotifications((prev) => [item, ...prev]);
    },
    []
  );

  const refreshData = useCallback(async () => {
    try {
      const [prodRes, ordRes] = await Promise.all([
        fetch("/api/products", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
      ]);
      if (prodRes.ok) {
        const data = await prodRes.json();
        if (Array.isArray(data.products)) setProducts(data.products);
      }
      if (ordRes.ok) {
        const data = await ordRes.json();
        if (Array.isArray(data.orders)) setOrders(data.orders);
      }
    } catch {
      // Fallback to seed state silently
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Hydrate localStorage & fetch server DB on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }
      const savedAddresses = localStorage.getItem(STORAGE_KEYS.ADDRESSES);
      if (savedAddresses) {
        const parsed = JSON.parse(savedAddresses);
        if (Array.isArray(parsed) && parsed.length > 0) setAddresses(parsed);
      }
      const savedNotifs = localStorage.getItem(STORAGE_KEYS.NOTIFS);
      if (savedNotifs) {
        const parsed = JSON.parse(savedNotifs);
        if (Array.isArray(parsed)) setNotifications(parsed);
      }
      const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed && typeof parsed.name === "string") setUser(parsed);
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {}
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(addresses));
    } catch {}
  }, [addresses, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.NOTIFS, JSON.stringify(notifications));
    } catch {}
  }, [notifications, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch {}
  }, [user, hydrated]);

  const addToCart = useCallback(
    (
      product: Product,
      variant: ProductVariant,
      quantity: number,
      note = "",
      onlySelectThis = false
    ) => {
      const itemId = `${product.id}__${variant.id}`;
      setCart((prev) => {
        const base = onlySelectThis
          ? prev.map((c) => ({ ...c, checked: false }))
          : [...prev];
        const existingIndex = base.findIndex((c) => c.id === itemId);
        if (existingIndex >= 0) {
          const existing = base[existingIndex];
          base[existingIndex] = {
            ...existing,
            quantity: Math.min(variant.stock, existing.quantity + quantity),
            note: note || existing.note,
            checked: true,
            price: variant.price,
            originalPrice: variant.originalPrice,
            maxStock: variant.stock,
          };
          return base;
        }
        return [
          {
            id: itemId,
            productId: product.id,
            variantId: variant.id,
            variantName: variant.name,
            productName: product.name,
            image: product.images[0],
            price: variant.price,
            originalPrice: variant.originalPrice,
            quantity: Math.min(Math.max(1, quantity), Math.max(1, variant.stock)),
            maxStock: Math.max(1, variant.stock),
            note,
            checked: true,
            store: product.store,
          },
          ...base,
        ];
      });
      if (!onlySelectThis) {
        showToast(`"${product.name.slice(0, 32)}..." masuk ke keranjang`, "success");
      }
    },
    [showToast]
  );

  const updateCartQty = useCallback((cartItemId: string, qty: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === cartItemId
          ? {
              ...item,
              quantity: Math.max(1, Math.min(item.maxStock, qty)),
            }
          : item
      )
    );
  }, []);

  const updateCartNote = useCallback((cartItemId: string, note: string) => {
    setCart((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, note } : item))
    );
  }, []);

  const toggleCartItemCheck = useCallback((cartItemId: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === cartItemId ? { ...item, checked: !item.checked } : item
      )
    );
  }, []);

  const toggleStoreItemsCheck = useCallback(
    (storeId: string, checked: boolean) => {
      setCart((prev) =>
        prev.map((item) =>
          item.store.id === storeId ? { ...item, checked } : item
        )
      );
    },
    []
  );

  const toggleAllCartItemsCheck = useCallback((checked: boolean) => {
    setCart((prev) => prev.map((item) => ({ ...item, checked })));
  }, []);

  const removeCartItem = useCallback(
    (cartItemId: string) => {
      setCart((prev) => prev.filter((item) => item.id !== cartItemId));
      showToast("Barang dihapus dari keranjang", "info");
    },
    [showToast]
  );

  const removeCheckedCartItems = useCallback(() => {
    setCart((prev) => prev.filter((item) => !item.checked));
  }, []);

  const selectPrimaryAddress = useCallback((addressId: string) => {
    setAddresses((prev) =>
      prev.map((addr) => ({ ...addr, isPrimary: addr.id === addressId }))
    );
  }, []);

  const addAddress = useCallback(
    (address: Omit<UserAddress, "id">) => {
      const newAddr: UserAddress = {
        ...address,
        id: `addr-${Date.now()}`,
      };
      setAddresses((prev) => {
        const cleaned = address.isPrimary
          ? prev.map((a) => ({ ...a, isPrimary: false }))
          : prev;
        return [newAddr, ...cleaned];
      });
      showToast("Alamat baru berhasil disimpan", "success");
    },
    [showToast]
  );

  const createOrders = useCallback(
    async (newOrders: Order[]): Promise<boolean> => {
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orders: newOrders }),
        });
        if (!res.ok) throw new Error("Gagal membuat pesanan");
        setOrders((prev) => [...newOrders, ...prev]);
        removeCheckedCartItems();
        pushNotification({
          title:
            newOrders[0].status === "Diproses"
              ? "Pembayaran Berhasil!"
              : "Menunggu Pembayaran",
          message: `${newOrders.length} pesanan (${newOrders[0].invoiceNumber}) berhasil dibuat di nyutnyut,YUKK.`,
          type: "order",
          link: "/orders",
        });
        refreshData();
        return true;
      } catch {
        showToast("Terjadi kesalahan saat memproses pesanan", "error");
        return false;
      }
    },
    [pushNotification, refreshData, removeCheckedCartItems, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus): Promise<boolean> => {
      try {
        const res = await fetch(`/api/orders/${orderId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.order : o))
        );
        pushNotification({
          title: `Status Pesanan: ${status}`,
          message: `Pesanan ${data.order.invoiceNumber} kini berstatus ${status}.`,
          type: "order",
          link: "/orders",
        });
        showToast(`Status pesanan diubah menjadi "${status}"`, "success");
        return true;
      } catch {
        showToast("Gagal memperbarui status pesanan", "error");
        return false;
      }
    },
    [pushNotification, showToast]
  );

  const addSellerProduct = useCallback(
    async (payload: NewProductPayload): Promise<Product | null> => {
      try {
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Gagal menambah produk");
        const data = await res.json();
        setProducts((prev) => [data.product, ...prev]);
        pushNotification({
          title: "Produk Baru Tayang!",
          message: `"${data.product.name}" sudah tampil di halaman utama nyutnyut,YUKK.`,
          type: "seller",
          link: `/product/${data.product.id}`,
        });
        showToast("Produk berhasil ditambahkan ke etalase!", "success");
        return data.product;
      } catch {
        showToast("Gagal menambahkan produk", "error");
        return null;
      }
    },
    [pushNotification, showToast]
  );

  const deleteSellerProduct = useCallback(
    async (productId: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/products/${productId}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Gagal menghapus");
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        showToast("Produk dihapus dari etalase", "info");
        return true;
      } catch {
        showToast("Gagal menghapus produk", "error");
        return false;
      }
    },
    [showToast]
  );

  const addProductReview = useCallback(
    async (
      productId: string,
      review: { rating: number; comment: string; variantName: string }
    ): Promise<boolean> => {
      try {
        const res = await fetch(`/api/products/${productId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "add_review",
            review: {
              ...review,
              userName: user.isLoggedIn ? user.name : "Pembeli Terverifikasi",
            },
          }),
        });
        if (!res.ok) throw new Error("Gagal mengirim ulasan");
        const data = await res.json();
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? data.product : p))
        );
        showToast("Terima kasih! Ulasan kamu telah dipublikasikan", "success");
        return true;
      } catch {
        showToast("Gagal menyimpan ulasan", "error");
        return false;
      }
    },
    [showToast, user]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const loginUser = useCallback(
    (name: string, email: string, phone: string) => {
      const parts = name.trim().split(/\s+/);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
          : name.slice(0, 2).toUpperCase();
      setUser({
        name: name.trim() || "Pembeli nyutnyut",
        email: email.trim() || "user@nyutnyut.id",
        phone: phone.trim() || "0812-0000-0000",
        memberTier: "Gold",
        avatarInitials: initials || "NY",
        isLoggedIn: true,
      });
      showToast(`Selamat datang kembali, ${name.trim()}!`, "success");
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    setUser((prev) => ({ ...prev, isLoggedIn: false }));
    showToast("Anda telah keluar dari akun", "info");
  }, [showToast]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      products,
      orders,
      cart,
      addresses,
      notifications,
      user,
      isLoading,
      searchQuery,
      selectedCategory,
      setSearchQuery,
      setSelectedCategory,
      refreshData,
      addToCart,
      updateCartQty,
      updateCartNote,
      toggleCartItemCheck,
      toggleStoreItemsCheck,
      toggleAllCartItemsCheck,
      removeCartItem,
      removeCheckedCartItems,
      cartCount,
      selectPrimaryAddress,
      addAddress,
      createOrders,
      updateOrderStatus,
      addSellerProduct,
      deleteSellerProduct,
      addProductReview,
      markAllNotificationsRead,
      pushNotification,
      loginUser,
      logoutUser,
      showToast,
    }),
    [
      products,
      orders,
      cart,
      addresses,
      notifications,
      user,
      isLoading,
      searchQuery,
      selectedCategory,
      refreshData,
      addToCart,
      updateCartQty,
      updateCartNote,
      toggleCartItemCheck,
      toggleStoreItemsCheck,
      toggleAllCartItemsCheck,
      removeCartItem,
      removeCheckedCartItems,
      cartCount,
      selectPrimaryAddress,
      addAddress,
      createOrders,
      updateOrderStatus,
      addSellerProduct,
      deleteSellerProduct,
      addProductReview,
      markAllNotificationsRead,
      pushNotification,
      loginUser,
      logoutUser,
      showToast,
    ]
  );

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
      {/* Global Toast Notification Stack */}
      <div className="fixed bottom-20 md:bottom-6 right-4 z-[90] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white transition-all animate-[fadeIn_0.2s_ease-out] ${
              toast.type === "error"
                ? "bg-red-600"
                : toast.type === "info"
                ? "bg-slate-800"
                : "bg-[#03AC0E]"
            }`}
          >
            <span className="inline-block w-2 h-2 rounded-full bg-white/90 shrink-0" />
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error("useMarketplace must be used inside MarketplaceProvider");
  }
  return ctx;
}
