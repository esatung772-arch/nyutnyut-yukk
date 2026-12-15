import { NextRequest, NextResponse } from "next/server";
import { readDb, updateDb } from "@/lib/db";
import { ProductReview } from "@/types/marketplace";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = await readDb();
    const product = db.products.find((p) => p.id === id);
    if (!product) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ product });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat detail produk" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const updated = await updateDb((db) => {
      const product = db.products.find((p) => p.id === id);
      if (!product) return null;

      if (body.action === "add_review" && body.review) {
        const rev: ProductReview = {
          id: `rev-${Date.now()}`,
          userName: String(body.review.userName || "Pembeli"),
          rating: Math.min(5, Math.max(1, Number(body.review.rating) || 5)),
          date: new Date().toISOString().slice(0, 10),
          variantName: String(
            body.review.variantName || product.variants[0]?.name || "Standar"
          ),
          comment: String(body.review.comment || "").trim(),
          helpfulCount: 0,
        };
        product.reviews.unshift(rev);
        product.reviewCount += 1;
        const avg =
          product.reviews.reduce((sum, r) => sum + r.rating, 0) /
          product.reviews.length;
        product.rating = Number(avg.toFixed(1));
      }

      if (typeof body.stock === "number") {
        product.stock = Math.max(0, body.stock);
        if (product.variants.length === 1) {
          product.variants[0].stock = product.stock;
        }
      }

      if (typeof body.price === "number" && body.price > 0) {
        product.price = body.price;
        if (product.variants.length === 1) {
          product.variants[0].price = body.price;
        }
      }

      return product;
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui produk" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const removed = await updateDb((db) => {
      const index = db.products.findIndex((p) => p.id === id);
      if (index === -1) return false;
      db.products.splice(index, 1);
      return true;
    });

    if (!removed) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus produk" },
      { status: 500 }
    );
  }
}
