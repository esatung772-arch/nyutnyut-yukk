import { NextRequest, NextResponse } from "next/server";
import { STORES } from "@/data/seed";
import { readDb, updateDb } from "@/lib/db";
import { CategoryName, Product } from "@/types/marketplace";

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json({ products: db.products });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat daftar produk" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const price = Number(body.price);
    const originalPrice = body.originalPrice ? Number(body.originalPrice) : undefined;
    const stock = Math.max(1, Number(body.stock) || 10);
    const category = (body.category || "Elektronik") as CategoryName;
    const image =
      String(body.image || "").trim() ||
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80";
    const description =
      String(body.description || "").trim() ||
      `${name} kualitas terbaik resmi dari nyutnyut Official Store. Pengiriman cepat, packing aman, dan bergaransi.`;
    const city = String(body.city || "Jakarta Selatan").trim();
    const isFlashSale = Boolean(body.isFlashSale);

    if (!name || !price || price <= 0) {
      return NextResponse.json(
        { error: "Nama produk dan harga valid wajib diisi" },
        { status: 400 }
      );
    }

    const validOriginal =
      originalPrice && originalPrice > price ? originalPrice : undefined;
    const discountPercent = validOriginal
      ? Math.round(((validOriginal - price) / validOriginal) * 100)
      : undefined;

    const id = `prod-${Date.now()}`;
    const slug = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${id.slice(-4)}`;

    const newProduct: Product = {
      id,
      name,
      slug,
      category,
      price,
      originalPrice: validOriginal,
      discountPercent,
      rating: 5.0,
      reviewCount: 0,
      soldCount: 0,
      stock,
      images: [image],
      description,
      weightGram: Number(body.weightGram) || 500,
      condition: "Baru",
      minOrder: 1,
      store: {
        ...STORES.myStore,
        city,
      },
      isFlashSale,
      flashSaleStockTotal: isFlashSale ? Math.max(stock, 20) : undefined,
      flashSaleStockLeft: isFlashSale ? Math.min(stock, 10) : undefined,
      createdAt: new Date().toISOString(),
      variants: [
        {
          id: `${id}-std`,
          name: "Standar",
          price,
          originalPrice: validOriginal,
          stock,
        },
      ],
      reviews: [],
    };

    await updateDb((db) => {
      db.products.unshift(newProduct);
    });

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menambahkan produk baru" },
      { status: 500 }
    );
  }
}
