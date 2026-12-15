import { NextRequest, NextResponse } from "next/server";
import { updateDb } from "@/lib/db";
import { OrderStatus } from "@/types/marketplace";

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

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const nextStatus = body.status as OrderStatus;

    const updated = await updateDb((db) => {
      const order = db.orders.find((o) => o.id === id);
      if (!order) return null;

      order.status = nextStatus;
      const nowLabel = formatNowWIB();

      if (nextStatus === "Diproses") {
        order.trackingHistory.push({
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
        order.resiNumber = resi;
        order.trackingHistory.push(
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
        order.trackingHistory.push({
          title: "Pesanan Tiba & Diterima",
          description: `Paket telah diterima oleh ${order.address.recipientName}. Transaksi selesai.`,
          timestamp: nowLabel,
          location: `${order.address.district}, ${order.address.city}`,
          completed: true,
        });
      } else if (nextStatus === "Dibatalkan") {
        order.trackingHistory.push({
          title: "Pesanan Dibatalkan",
          description: "Pesanan dibatalkan dan dana (jika ada) dikembalikan otomatis.",
          timestamp: nowLabel,
          location: "Sistem nyutnyut,YUKK",
          completed: true,
        });
      }

      return order;
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan" },
      { status: 500 }
    );
  }
}
