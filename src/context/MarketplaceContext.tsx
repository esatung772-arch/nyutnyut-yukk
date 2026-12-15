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
  STORES,
} from "@/data/seed";
import {
  AppNotification,
  CartItem,
  CategoryName,
  Order,
  OrderStatus,
  Product,
  ProductReview,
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
  selectPrimaryAddress: (addressId: string) => void;
  addAddress: (address: Omit<UserAddress, "id">) => void;
  createOrders: (newOrders: Order[]) => Promise<boolean>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<boolean>;
  addSellerProduct: (payload: NewProductPayload) => Promise<Product | null>;
  deleteSellerProduct: (productId: string) => Promise<boolean>;
  addProductReview: (
    productId: string,
    review: { rating: number; comment: string; variantName: string }
  ) => Promise<boolean>;
  markAllNotificationsRead: () => void;
  pushNotification: (
    notif: Omit<AppNotification, "id" | "timestamp" | "read">
  ) => void;
  loginUser: (name: string, email: string, phone: string) => void;
  logoutUser: () => void;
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
  CUSTOM_PRODUCTS: "nyutnyut_yukk_custom_products_v1",
  ORDERS: "nyutnyut_yukk_orders_v1",
};

const DEFAULT_USER: UserProfile = {
  name: "Rizky Pratama",
  email: "rizky.pratama@nyutnyut.id",
  phone: "0812-8890-4421",
  memberTier: "Gold",
  avatarInitials: "RP",
  isLoggedIn: true,
};

function formatNowWIB(): string {
  const now = new Date();
  const formatted = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);
  return `${formatted} WIB`;
}

function applyLocalOrderStatus(order: Order, nextStatus: OrderStatus): Order {
  const nowLabel = formatNowWIB();
  const updated: Order = {
    ...order,
    status: nextStatus,
    trackingHistory: [...order.trackingHistory],
  };

  if (nextStatus === "Diproses") {
    updated.trackingHistory.push({
      title: "Pesanan Diterima & Diproses Penjual",
      description: `${order.store.name} telah menerima pesanan dan sedang mengemas barang Anda`,
      timestamp: nowLabel,
      location: order.store.city,
      completed: true,
    });
  } else if (nextStatus === "Dikirim") {
    const courierPrefix =
      order.shippingMethod.id === "instan"
        ? "GSN"
        : order.shippingMethod.id === "kargo"
        ? "JTR"
        : "JNE";
    const resi =
      order.resiNumber ||
      `NYT-${courierPrefix}-${Math.floor(10000000 + Math.random() * 89999999)}`;
    updated.resiNumber = resi;
    updated.trackingHistory.push(
      {
        title: "Diserahkan ke Kurir",
        description: `Paket diserahkan ke ${order.shippingMethod.courier} dengan resi ${resi}`,
        timestamp: nowLabel,
        location: `Hub ${order.store.city}`,
        completed: true,
      },
      {
        title: "Dalam Perjalanan ke Tujuan",
        description: `Paket sedang menuju alamat di ${order.address.city}`,
        timestamp: nowLabel,
        location: `Transit ${order.address.city}`,
        completed: true,
      }
    );
  } else if (nextStatus === "Selesai") {
    updated.trackingHistory.push({
      title: "Pesanan Tiba & Diterima",
      description: `Paket telah diterima oleh ${order.address.recipientName}. Transaksi selesai.`,
      timestamp: nowLabel,
      location: `${order.address.district}, ${order.address.city}`,
      completed: true,
    });
  } else if (nextStatus === "Dibatalkan") {
    updated.trackingHistory.push({
      title: "Pesanan Dibatalkan",
      description:
        "Pesanan dibatalkan dan dana (jika ada) dikembalikan otomatis.",
      timestamp: nowLabel,
      location: "Sistem nyutnyut,YUKK",
      completed: true,
    });
  }

  return updated;
}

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
      // Static hosting (GitHub Pages): keep seed + localStorage state
    } finally {
      setIsLoading(false);
    }
  }, []);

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
      const savedCustomProds = localStorage.getItem(
        STORAGE_KEYS.CUSTOM_PRODUCTS
      );
      if (savedCustomProds) {
        const parsed = JSON.parse(savedCustomProds) as Product[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const uniqueNew = parsed.filter((p) => !existingIds.has(p.id));
            return [...uniqueNew, ...prev];
          });
        }
      }
      const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (savedOrders) {
        const parsed = JSON.parse(savedOrders) as Order[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setOrders(parsed);
        }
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

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {}
  }, [orders, hydrated]);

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
            quantity: Math.min(
              Math.max(1, quantity),
              Math.max(1, variant.stock)
            ),
            maxStock: Math.max(1, variant.stock),
            note,
            checked: true,
            store: product.store,
          },
          ...base,
        ];
      });
      if (!onlySelectThis) {
        showToast(
          `"${product.name.slice(0, 32)}..." masuk ke keranjang`,
          "success"
        );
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
        if (res.ok) {
          refreshData();
        }
      } catch {
        // Static GitHub Pages fallback
      }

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
      return true;
    },
    [pushNotification, refreshData, removeCheckedCartItems]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus): Promise<boolean> => {
      let updatedOrder: Order | null = null;
      try {
        const res = await fetch(`/api/orders/${orderId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        if (res.ok) {
          const data = await res.json();
          updatedOrder = data.order;
        }
      } catch {
        // Static GitHub Pages fallback
      }

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          const next = updatedOrder || applyLocalOrderStatus(o, status);
          updatedOrder = next;
          return next;
        })
      );

      pushNotification({
        title: `Status Pesanan: ${status}`,
        message: `Pesanan ${updatedOrder?.invoiceNumber || orderId} kini berstatus ${status}.`,
        type: "order",
        link: "/orders",
      });
      showToast(`Status pesanan diubah menjadi "${status}"`, "success");
      return true;
    },
    [pushNotification, showToast]
  );

  const addSellerProduct = useCallback(
    async (payload: NewProductPayload): Promise<Product | null> => {
      const validOriginal =
        payload.originalPrice && payload.originalPrice > payload.price
          ? payload.originalPrice
          : undefined;
      const discountPercent = validOriginal
        ? Math.round(((validOriginal - payload.price) / validOriginal) * 100)
        : undefined;
      const id = `prod-custom-${Date.now()}`;

      let created: Product = {
        id,
        name: payload.name,
        slug: `${payload.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")}-${id.slice(-4)}`,
        category: payload.category,
        price: payload.price,
        originalPrice: validOriginal,
        discountPercent,
        rating: 5.0,
        reviewCount: 0,
        soldCount: 0,
        stock: Math.max(1, payload.stock),
        images: [payload.image],
        description: payload.description,
        weightGram: 500,
        condition: "Baru",
        minOrder: 1,
        store: {
          ...STORES.myStore,
          city: payload.city || "Jakarta Selatan",
        },
        isFlashSale: Boolean(payload.isFlashSale),
        flashSaleStockTotal: payload.isFlashSale
          ? Math.max(payload.stock, 20)
          : undefined,
        flashSaleStockLeft: payload.isFlashSale
          ? Math.min(payload.stock, 10)
          : undefined,
        createdAt: new Date().toISOString(),
        variants: [
          {
            id: `${id}-std`,
            name: "Standar",
            price: payload.price,
            originalPrice: validOriginal,
            stock: Math.max(1, payload.stock),
          },
        ],
        reviews: [],
      };

      try {
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.product) created = data.product;
        }
      } catch {
        // Static GitHub Pages fallback
      }

      setProducts((prev) => [created, ...prev]);
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_PRODUCTS);
        const list = saved ? (JSON.parse(saved) as Product[]) : [];
        localStorage.setItem(
          STORAGE_KEYS.CUSTOM_PRODUCTS,
          JSON.stringify([created, ...list])
        );
      } catch {}

      pushNotification({
        title: "Produk Baru Tayang!",
        message: `"${created.name}" sudah tampil di halaman utama nyutnyut,YUKK.`,
        type: "seller",
        link: `/product/custom?customId=${encodeURIComponent(created.id)}`,
      });
      showToast("Produk berhasil ditambahkan ke etalase!", "success");
      return created;
    },
    [pushNotification, showToast]
  );

  const deleteSellerProduct = useCallback(
    async (productId: string): Promise<boolean> => {
      try {
        await fetch(`/api/products/${productId}`, { method: "DELETE" });
      } catch {
        // Static GitHub Pages fallback
      }

      setProducts((prev) => prev.filter((p) => p.id !== productId));
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_PRODUCTS);
        if (saved) {
          const list = (JSON.parse(saved) as Product[]).filter(
            (p) => p.id !== productId
          );
          localStorage.setItem(
            STORAGE_KEYS.CUSTOM_PRODUCTS,
            JSON.stringify(list)
          );
        }
      } catch {}

      showToast("Produk dihapus dari etalase", "info");
      return true;
    },
    [showToast]
  );

  const addProductReview = useCallback(
    async (
      productId: string,
      review: { rating: number; comment: string; variantName: string }
    ): Promise<boolean> => {
      let updatedFromServer: Product | null = null;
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
        if (res.ok) {
          const data = await res.json();
          updatedFromServer = data.product;
        }
      } catch {
        // Static GitHub Pages fallback
      }

      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          if (updatedFromServer) return updatedFromServer;
          const newRev: ProductReview = {
            id: `rev-${Date.now()}`,
            userName: user.isLoggedIn ? user.name : "Pembeli Terverifikasi",
            rating: review.rating,
            date: new Date().toISOString().slice(0, 10),
            variantName: review.variantName,
            comment: review.comment,
            helpfulCount: 0,
          };
          const nextReviews = [newRev, ...p.reviews];
          const avg =
            nextReviews.reduce((s, r) => s + r.rating, 0) / nextReviews.length;
          return {
            ...p,
            reviews: nextReviews,
            reviewCount: p.reviewCount + 1,
            rating: Number(avg.toFixed(1)),
          };
        })
      );

      showToast("Terima kasih! Ulasan kamu telah dipublikasikan", "success");
      return true;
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
      <div className="fixed bottom-20 md:bottom-6 right-4 z-[90] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white transition-all ${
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
