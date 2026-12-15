import { NextRequest, NextResponse } from "next/server";
import { readDb, updateDb } from "@/lib/db";
import { Order } from "@/types/marketplace";

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json({ orders: db.orders });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat daftar pesanan" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const incomingOrders: Order[] = Array.isArray(body.orders)
      ? body.orders
      : body.order
      ? [body.order]
      : [];

    if (incomingOrders.length === 0) {
      return NextResponse.json(
        { error: "Data pesanan kosong" },
        { status: 400 }
      );
    }

    await updateDb((db) => {
      for (const order of incomingOrders) {
        db.orders.unshift(order);

        // Deduct variant stock & increment sold count
        for (const item of order.items) {
          const product = db.products.find((p) => p.id === item.productId);
          if (product) {
            product.soldCount += item.quantity;
            const variant = product.variants.find(
              (v) => v.id === item.variantId
            );
            if (variant) {
              variant.stock = Math.max(0, variant.stock - item.quantity);
            }
            product.stock = product.variants.reduce((s, v) => s + v.stock, 0);
            if (product.isFlashSale && typeof product.flashSaleStockLeft === "number") {
              product.flashSaleStockLeft = Math.max(
                1,
                product.flashSaleStockLeft - item.quantity
              );
            }
          }
        }
      }
    });

    return NextResponse.json({ orders: incomingOrders }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal membuat pesanan" },
      { status: 500 }
    );
  }
}
