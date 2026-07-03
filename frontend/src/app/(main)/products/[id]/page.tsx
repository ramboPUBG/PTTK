"use client";

import { useEffect, use } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useFetch } from "@/hooks/useFetch";
import { Product, ApiResponse } from "@/types";

import { ProductGallery } from "./components/ProductGallery";
import { ProductInfo } from "./components/ProductInfo";
import { RelatedProducts } from "./components/RelatedProducts";
import { ReviewsSection } from "./components/ReviewsSection";

function getStatusCode(err: unknown) {
  if (typeof err === "object" && err !== null && "response" in err) {
    return (err as { response?: { status?: number } }).response?.status;
  }
  return undefined;
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;
  
  const { data: productResult, isLoading, error: fetchError } = useFetch<ApiResponse<Product>>(`/products/${id}`);
  
  useEffect(() => {
    const status = getStatusCode(fetchError);
    if (status === 404 || (!isLoading && !fetchError && !productResult?.data)) {
      router.replace('/404');
    }
  }, [fetchError, isLoading, productResult, router]);

  if (isLoading) {
    return <div className="py-20 text-center text-lg">Đang tải thông tin sản phẩm...</div>;
  }

  if (fetchError || !productResult?.data) {
    return null;
  }

  const product = productResult.data;

  return (
    <div className="bg-muted/30 pb-16">
      <div className="bg-white border-b border-border mb-6">
        <div className="container mx-auto px-4 py-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary">Trang chủ</Link>
          <span>/</span>
          {product.categoryId && (
             <>
               <Link href={`/products?category=${product.categoryId._id}`} className="hover:text-primary">{product.categoryId.name}</Link>
               <span>/</span>
             </>
          )}
          <span className="text-foreground line-clamp-1">{product.title}</span>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="bg-white p-4 md:p-6 rounded-2xl border border-border flex flex-col md:flex-row gap-6">
              <ProductGallery images={product.images} title={product.title} />
              <ProductInfo product={product} id={id} />
            </div>
            
            <div className="bg-white p-6 rounded-2xl border border-border">
              <h2 className="text-lg font-bold text-foreground mb-4 pb-2 border-b border-border">Mô tả sản phẩm</h2>
              <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
                {product.description || 'Chưa có mô tả'}
              </div>
              <div className="mt-6 pt-6 border-t border-border">
                <h3 className="text-sm font-bold text-foreground mb-3">Thuộc tính chi tiết:</h3>
                <div className="grid grid-cols-2 gap-y-3 text-sm">
                  <div className="flex">
                    <span className="text-muted-foreground w-32">Danh mục:</span>
                    <span className="font-medium text-foreground">{product.categoryId?.name}</span>
                  </div>
                  {product.brand && (
                    <div className="flex">
                      <span className="text-muted-foreground w-32">Thương hiệu:</span>
                      <span className="font-medium text-foreground">{product.brand}</span>
                    </div>
                  )}
                  <div className="flex">
                     <span className="text-muted-foreground w-32">Ngày đăng:</span>
                     <span className="font-medium text-foreground">{new Date(product.createdAt).toLocaleDateString("vi-VN")}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <ReviewsSection productId={id} />
          </div>
          
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white p-5 rounded-2xl border border-border">
              <h3 className="font-bold text-foreground mb-4">Cam kết từ Fashion Shop</h3>
              <ul className="flex flex-col gap-4 text-sm text-muted-foreground">
                <li className="flex items-start gap-3">
                  <div className="text-green-500 mt-0.5">✅</div>
                  <div>
                    <p className="font-medium text-foreground">Sản phẩm chính hãng 100%</p>
                    <p className="text-xs mt-1">Nguồn gốc rõ ràng, đảm bảo chất lượng</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="text-green-500 mt-0.5">✅</div>
                  <div>
                    <p className="font-medium text-foreground">Giao hàng siêu tốc</p>
                    <p className="text-xs mt-1">Nhận hàng trong 2-4 ngày làm việc</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="text-green-500 mt-0.5">✅</div>
                  <div>
                    <p className="font-medium text-foreground">Đổi trả dễ dàng</p>
                    <p className="text-xs mt-1">Đổi trả trong 7 ngày nếu lỗi nhà sản xuất</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
        
        {product.categoryId?._id && (
           <RelatedProducts categoryId={product.categoryId._id} currentProductId={product._id} />
        )}
      </div>
    </div>
  );
}
