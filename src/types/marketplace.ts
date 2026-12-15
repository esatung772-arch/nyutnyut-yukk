export type CategoryName =
  | "Elektronik"
  | "Fashion"
  | "Makanan & Minuman"
  | "Kesehatan"
  | "Rumah Tangga"
  | "Hobi";

export type OrderStatus =
  | "Menunggu Pembayaran"
  | "Diproses"
  | "Dikirim"
  | "Selesai"
  | "Dibatalkan";

export type ShippingMethodId = "reguler" | "instan" | "kargo";

export interface ShippingOption {
  id: ShippingMethodId;
  label: string;
  courier: string;
  price: number;
  eta: string;
  description: string;
}

export interface ProductVariant {
  id: string;
  name: string; // e.g., "Hitam - 128GB" or "Emerald - L"
  color?: string;
  colorHex?: string;
  size?: string;
  price: number;
  originalPrice?: number;
  stock: number;
}

export interface ProductReview {
  id: string;
  userName: string;
  rating: number;
  date: string;
  variantName: string;
  comment: string;
  helpfulCount: number;
}

export interface StoreInfo {
  id: string;
  name: string;
  city: string;
  badge: "Official Store" | "Power Merchant Pro" | "Power Merchant";
  rating: number;
  responseTime: string;
  avatarColor: string;
  isUserStore?: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: CategoryName;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  rating: number;
  reviewCount: number;
  soldCount: number;
  stock: number;
  images: string[];
  description: string;
  weightGram: number;
  condition: "Baru" | "Bekas";
  minOrder: number;
  store: StoreInfo;
  variants: ProductVariant[];
  reviews: ProductReview[];
  isFlashSale?: boolean;
  hasCashback?: boolean;
  flashSaleStockTotal?: number;
  flashSaleStockLeft?: number;
  createdAt: string;
}

export interface CartItem {
  id: string; // `${productId}__${variantId}`
  productId: string;
  variantId: string;
  variantName: string;
  productName: string;
  image: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  maxStock: number;
  note: string;
  checked: boolean;
  store: StoreInfo;
}

export interface UserAddress {
  id: string;
  label: string; // "Rumah", "Kantor", "Kost"
  recipientName: string;
  phone: string;
  street: string;
  district: string;
  city: string;
  province: string;
  postalCode: string;
  isPrimary: boolean;
}

export interface TrackingStep {
  title: string;
  description: string;
  timestamp: string;
  location: string;
  completed: boolean;
}

export interface OrderItem {
  productId: string;
  productName: string;
  variantId: string;
  variantName: string;
  image: string;
  price: number;
  quantity: number;
  note?: string;
}

export interface Order {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  status: OrderStatus;
  store: StoreInfo;
  items: OrderItem[];
  address: UserAddress;
  shippingMethod: ShippingOption;
  paymentMethod: {
    id: string;
    category: "Virtual Account" | "E-Wallet" | "QRIS";
    name: string;
    code?: string;
  };
  subtotal: number;
  shippingCost: number;
  serviceFee: number;
  totalAmount: number;
  resiNumber?: string;
  trackingHistory: TrackingStep[];
  buyerName: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: "order" | "promo" | "seller";
  link?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  memberTier: "Silver" | "Gold" | "Platinum";
  avatarInitials: string;
  isLoggedIn: boolean;
}

export interface DatabaseState {
  products: Product[];
  orders: Order[];
}
