import { SEED_PRODUCTS } from "@/data/seed";
import ProductDetailClient from "./ProductDetailClient";

export function generateStaticParams() {
  return [
    ...SEED_PRODUCTS.map((p) => ({ id: p.id })),
    { id: "custom" },
  ];
}

export default function ProductDetailPage() {
  return <ProductDetailClient />;
}
