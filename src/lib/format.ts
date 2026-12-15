import { CategoryName, ShippingOption } from "@/types/marketplace";

export const APP_NAME = "nyutnyut,YUKK";
export const SERVICE_FEE = 2000;

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\s+/g, "");
}

export function formatSoldCount(count: number): string {
  if (count >= 10000) {
    return `${(count / 1000).toFixed(0)} rb+`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(".", ",")} rb+`;
  }
  if (count >= 100) {
    return `${Math.floor(count / 10) * 10}+`;
  }
  return `${count}`;
}

export function formatDateID(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeID(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export const CATEGORIES: {
  name: CategoryName;
  shortLabel: string;
  tagline: string;
  bgClass: string;
  iconColor: string;
}[] = [
  {
    name: "Elektronik",
    shortLabel: "Elektronik",
    tagline: "Gadget & Audio",
    bgClass: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    name: "Fashion",
    shortLabel: "Fashion",
    tagline: "Outfit Harian",
    bgClass: "bg-pink-50",
    iconColor: "text-pink-600",
  },
  {
    name: "Makanan & Minuman",
    shortLabel: "Makanan",
    tagline: "Kopi & Camilan",
    bgClass: "bg-amber-50",
    iconColor: "text-amber-600",
  },
  {
    name: "Kesehatan",
    shortLabel: "Kesehatan",
    tagline: "Vitamin & Care",
    bgClass: "bg-emerald-50",
    iconColor: "text-[#03AC0E]",
  },
  {
    name: "Rumah Tangga",
    shortLabel: "Rumah Tangga",
    tagline: "Dapur & Dekor",
    bgClass: "bg-teal-50",
    iconColor: "text-teal-600",
  },
  {
    name: "Hobi",
    shortLabel: "Hobi",
    tagline: "Olahraga & Gear",
    bgClass: "bg-purple-50",
    iconColor: "text-purple-600",
  },
];

export const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: "reguler",
    label: "Reguler",
    courier: "JNE / SiCepat Reguler",
    price: 15000,
    eta: "Estimasi tiba 2 - 3 hari",
    description: "Pengiriman ekonomis terpercaya ke seluruh Indonesia",
  },
  {
    id: "instan",
    label: "Instan / Same Day",
    courier: "GoSend / GrabExpress",
    price: 35000,
    eta: "Estimasi tiba hari ini (3 - 6 jam)",
    description: "Diantar langsung oleh kurir instan dengan pelacakan live",
  },
  {
    id: "kargo",
    label: "Kargo",
    courier: "JNE Trucking (JTR)",
    price: 25000,
    eta: "Estimasi tiba 3 - 5 hari",
    description: "Hemat untuk paket berat atau pembelian jumlah banyak",
  },
];

export interface PaymentOption {
  id: string;
  category: "Virtual Account" | "E-Wallet" | "QRIS";
  name: string;
  subtitle: string;
  badgeColor: string;
  codePrefix: string;
}

export const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: "va-bca",
    category: "Virtual Account",
    name: "BCA Virtual Account",
    subtitle: "Verifikasi otomatis via m-BCA / KlikBCA",
    badgeColor: "bg-blue-700 text-white",
    codePrefix: "80777",
  },
  {
    id: "va-mandiri",
    category: "Virtual Account",
    name: "Mandiri Virtual Account",
    subtitle: "Bayar cepat lewat Livin' by Mandiri",
    badgeColor: "bg-sky-900 text-amber-300",
    codePrefix: "88708",
  },
  {
    id: "va-bni",
    category: "Virtual Account",
    name: "BNI Virtual Account",
    subtitle: "Bayar lewat wondr by BNI / ATM BNI",
    badgeColor: "bg-orange-600 text-white",
    codePrefix: "82770",
  },
  {
    id: "va-bri",
    category: "Virtual Account",
    name: "BRI Virtual Account",
    subtitle: "Bayar mudah melalui BRImo",
    badgeColor: "bg-blue-800 text-white",
    codePrefix: "12808",
  },
  {
    id: "ew-gopay",
    category: "E-Wallet",
    name: "GoPay",
    subtitle: "Saldo GoPay instan tanpa biaya admin",
    badgeColor: "bg-sky-500 text-white",
    codePrefix: "GP",
  },
  {
    id: "ew-ovo",
    category: "E-Wallet",
    name: "OVO",
    subtitle: "Cashback OVO Points untuk member aktif",
    badgeColor: "bg-purple-700 text-white",
    codePrefix: "OVO",
  },
  {
    id: "ew-dana",
    category: "E-Wallet",
    name: "DANA",
    subtitle: "Pembayaran aman & cepat via DANA",
    badgeColor: "bg-blue-500 text-white",
    codePrefix: "DN",
  },
  {
    id: "qris-all",
    category: "QRIS",
    name: "QRIS (Semua Bank & E-Wallet)",
    subtitle: "Scan kode QR dari aplikasi pembayaran mana saja",
    badgeColor: "bg-red-600 text-white",
    codePrefix: "QRIS",
  },
];

export const UNSPLASH_PRESETS: { label: string; url: string; category: CategoryName }[] = [
  {
    label: "Headphone Wireless",
    url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    category: "Elektronik",
  },
  {
    label: "Smartwatch Modern",
    url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    category: "Elektronik",
  },
  {
    label: "Sepatu Sneakers",
    url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    category: "Fashion",
  },
  {
    label: "Biji Kopi Nusantara",
    url: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80",
    category: "Makanan & Minuman",
  },
  {
    label: "Skincare & Vitamin",
    url: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80",
    category: "Kesehatan",
  },
  {
    label: "Lampu Meja Minimalis",
    url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    category: "Rumah Tangga",
  },
  {
    label: "Kamera Mirrorless",
    url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
    category: "Hobi",
  },
];
