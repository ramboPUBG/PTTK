"use client";

import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/ui/ProductCard";
import { useFetch } from "@/hooks/useFetch";
import { PaginatedProducts, ApiResponse, Category, Brand, Banner, getProductImageUrl } from "@/types";

export default function HomePage() {
  const { data: bannersResult, isLoading: isLoadingBanners } = useFetch<ApiResponse<Banner[]>>('/banners?client=true');
  const { data: categoriesResult, isLoading: isLoadingCategories, error: categoriesError } = useFetch<ApiResponse<Category[]>>('/categories');
  const { data: productsResult, isLoading: isLoadingProducts, error: productsError } = useFetch<PaginatedProducts>('/products?limit=12&isFeatured=true');
  const { data: brandsResult, isLoading: isLoadingBrands } = useFetch<ApiResponse<Brand[]>>('/brands/active');

  const banners = bannersResult?.data || [];
  const categories = categoriesResult?.data || [];
  const products = productsResult?.data || [];
  const brands = brandsResult?.data || [];

  // Default banner if no banner from API
  const mainBanner = banners.length > 0 ? banners[0] : null;

  return (
    <div className="bg-background pb-16">
      {/* Hero Banner Area */}
      <div className="bg-muted overflow-hidden relative">
        <div className="container mx-auto px-4 py-12 md:py-24 flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
          <div className="md:w-1/2 animate-slide-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/10 text-secondary text-sm font-semibold mb-6">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
              {mainBanner?.title || "Bộ sưu tập Xuân Hè 2026"}
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-[1.1] tracking-tight">
              Định hình phong cách, <br />
              <span className="text-secondary font-serif italic">Khẳng định cá tính</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-10 max-w-lg leading-relaxed">
              Khám phá bộ sưu tập thời trang cao cấp với đa dạng mẫu mã, phù hợp với mọi phong cách. Tự tin tỏa sáng mỗi ngày cùng chúng tôi.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href={mainBanner?.link || "/products"} className="bg-primary text-primary-foreground px-8 py-4 rounded-full font-semibold hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
                Mua sắm ngay
              </Link>
              <Link href="/products?isNewArrival=true" className="bg-white text-foreground border border-border px-8 py-4 rounded-full font-semibold hover:bg-muted transition-all">
                Hàng mới về
              </Link>
            </div>
          </div>
          
          <div className="md:w-1/2 flex justify-center lg:justify-end relative animate-fade-in">
            <div className="absolute inset-0 bg-gradient-to-tr from-secondary/20 to-transparent rounded-full blur-3xl -z-10 w-3/4 h-3/4 m-auto"></div>
            <div className="relative w-full max-w-[500px] aspect-[4/5] rounded-t-[100px] rounded-b-3xl overflow-hidden shadow-2xl shadow-black/10">
              <Image
                src={mainBanner?.imageUrl || "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80"}
                alt="Thời trang cao cấp"
                fill
                priority
                loading="eager"
                sizes="(max-width: 768px) 100vw, 500px"
                className="object-cover"
                unoptimized
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-20">
        {/* Categories Section */}
        <section className="mb-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Khám phá theo danh mục</h2>
              <p className="text-muted-foreground">Lựa chọn trang phục yêu thích của bạn theo danh mục</p>
            </div>
            <Link href="/categories" className="text-primary font-medium hover:underline hidden sm:block">
              Xem tất cả
            </Link>
          </div>
          
          {isLoadingCategories ? (
            <div className="text-center py-8">Đang tải danh mục...</div>
          ) : categoriesError ? (
            <div className="text-center text-red-500 py-8">Không thể tải danh mục</div>
          ) : categories.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">Chưa có danh mục nào</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
              {categories.map((cat) => (
                <Link href={`/products?category=${cat._id}`} key={cat._id} className="group bg-white p-6 rounded-2xl border border-border text-center hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
                  <div className="w-14 h-14 bg-muted group-hover:bg-primary/10 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl transition-colors">
                    {cat.icon || "👗"}
                  </div>
                  <h3 className="font-medium text-sm text-foreground mb-1 group-hover:text-primary transition-colors">{cat.name}</h3>
                  <p className="text-xs text-muted-foreground">{cat.count || 0} sản phẩm</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* New Arrivals Section */}
        <section className="mb-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-3 font-serif">Sản phẩm nổi bật</h2>
              <p className="text-muted-foreground">Những bộ sưu tập thời trang được yêu thích nhất</p>
            </div>
            <Link href="/products" className="text-primary font-medium hover:underline hidden sm:block">
              Xem tất cả
            </Link>
          </div>
          
          {isLoadingProducts ? (
             <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-6">
                {[1,2,3,4,5].map(i => <div key={i} className="aspect-[3/4] bg-muted animate-pulse rounded-xl"></div>)}
             </div>
          ) : productsError ? (
             <div className="text-center text-red-500 py-12">Không thể tải sản phẩm</div>
          ) : products.length === 0 ? (
             <div className="text-center py-12 text-muted-foreground">Chưa có sản phẩm nào</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-6">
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
                  imageUrl={getProductImageUrl(product, 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&q=80')}
                  isNewArrival={product.isNewArrival}
                  isFeatured={product.isFeatured}
                />
              ))}
            </div>
          )}
        </section>

        {/* Brands Section */}
        {!isLoadingBrands && brands.length > 0 && (
          <section className="mb-20 border-t border-border pt-16">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold text-foreground mb-3 uppercase tracking-wider">Thương hiệu đối tác</h2>
              <p className="text-muted-foreground">Các thương hiệu thời trang hàng đầu đã đồng hành cùng chúng tôi</p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 items-center opacity-70">
              {brands.map((brand) => (
                <div key={brand._id} className="text-xl font-bold font-serif hover:text-primary hover:opacity-100 transition-all cursor-pointer">
                  {brand.logo ? (
                    <img src={brand.logo} alt={brand.name} className="h-8 md:h-12 object-contain" />
                  ) : (
                    brand.name.toUpperCase()
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
