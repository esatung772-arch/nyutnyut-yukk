import Link from "next/link";
import { ShieldCheck, ShoppingBag, Truck, Wallet } from "lucide-react";
import { APP_NAME } from "@/lib/format";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-12 pb-20 md:pb-10">
      {/* Trust Strip */}
      <div className="border-b border-gray-100 bg-[#F9FAFB]">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#EBFFEF] text-[#03AC0E] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">
                100% Transaksi Aman
              </p>
              <p className="text-xs text-gray-500">
                Dana diteruskan ke penjual setelah barang kamu terima.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#EBFFEF] text-[#03AC0E] flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">
                Pengiriman Lengkap & Cepat
              </p>
              <p className="text-xs text-gray-500">
                Pilihan Instan Same Day, Reguler, hingga Kargo hemat.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#EBFFEF] text-[#03AC0E] flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">
                Metode Bayar Lengkap
              </p>
              <p className="text-xs text-gray-500">
                Virtual Account bank besar, GoPay, OVO, DANA, dan QRIS.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 pt-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[#03AC0E] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-extrabold text-[#03AC0E]">
              nyutnyut<span className="text-gray-900">,YUKK</span>
            </span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">
            Platform belanja online & UMKM modern Indonesia dengan pengalaman
            belanja cepat, transparan, dan menyenangkan.
          </p>
        </div>

        <div>
          <h4 className="font-bold text-gray-900 mb-3">Belanja</h4>
          <ul className="space-y-2 text-xs text-gray-600">
            <li>
              <Link href="/#flash-sale" className="hover:text-[#03AC0E]">
                Kejar Diskon / Flash Sale
              </Link>
            </li>
            <li>
              <Link href="/#produk-rekomendasi" className="hover:text-[#03AC0E]">
                Produk Rekomendasi
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-[#03AC0E]">
                Keranjang Belanja
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-[#03AC0E]">
                Riwayat & Lacak Pesanan
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-gray-900 mb-3">Jual di {APP_NAME}</h4>
          <ul className="space-y-2 text-xs text-gray-600">
            <li>
              <Link href="/seller" className="hover:text-[#03AC0E]">
                Dashboard Toko Saya
              </Link>
            </li>
            <li>
              <Link href="/seller" className="hover:text-[#03AC0E]">
                Tambah Produk Baru
              </Link>
            </li>
            <li>
              <Link href="/seller" className="hover:text-[#03AC0E]">
                Kelola Pesanan Masuk
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-gray-900 mb-3">Bantuan & Keamanan</h4>
          <ul className="space-y-2 text-xs text-gray-600">
            <li>Pusat Bantuan 24/7</li>
            <li>Syarat & Ketentuan</li>
            <li>Kebijakan Privasi</li>
            <li>Garansi Uang Kembali</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 lg:px-6 mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
        <p>© 2026 {APP_NAME}. Seluruh hak cipta dilindungi.</p>
        <p>Dibangun dengan Next.js, Tailwind CSS & Full-Stack API.</p>
      </div>
    </footer>
  );
}
