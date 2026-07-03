"use client";

import Link from "next/link";
import { ProductCard } from "@/components/ui/ProductCard";
import { useFetch } from "@/hooks/useFetch";
import { PaginatedProducts, getProductImageUrl } from "@/types";

export function RelatedProducts({ categoryId, currentProductId }: { categoryId: string; currentProductId: string }) {
  const { data: result, isLoading, error } = useFetch<PaginatedProducts>(
    categoryId ? `/products?category=${categoryId}&limit=6` : null
  );

  const products = result?.data?.filter((p) => p._id !== currentProductId) || [];

  if (isLoading) return <div className="py-8 text-center">Đang tải sản phẩm liên quan...</div>;
  if (error || products.length === 0) return null;

  return (
    <div className="mt-12 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-foreground">Sản phẩm cùng danh mục</h2>
        <Link href={`/products?category=${categoryId}`} className="text-primary font-medium hover:underline">
          Xem tất cả
        </Link>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4 lg:gap-6">
        {products.map((product) => (
          <ProductCard 
            key={product._id} 
            id={product._id}
            title={product.title}
            brand={product.brand}
            price={product.sellingPrice}
            originalPrice={product.originalPrice}
            totalStock={product.totalStock}
            variants={product.variants}
            imageUrl={getProductImageUrl(product)}
          />
        ))}
      </div>
    </div>
  );
}
