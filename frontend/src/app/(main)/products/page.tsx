"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/ui/ProductCard";
import api from "@/services/api";
import { useFetch } from "@/hooks/useFetch";
import { Product, PaginatedProducts, getProductImageUrl, Category, ApiResponse } from "@/types";

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const { data: categoriesResult } = useFetch<ApiResponse<Category[]>>('/categories');
  const categories = categoriesResult?.data || [];
  
  const { data: brandsResult } = useFetch<{ success: boolean, data: string[] }>('/products/brands');
  const brandsList = brandsResult?.data || [];
  
  const qParam = searchParams.get("q") || "";
  const categoryParam = searchParams.get("category") || "";
  const sortParam = searchParams.get("sort") || "newest";
  
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [size, setSize] = useState(searchParams.get("size") || "");
  const [color, setColor] = useState(searchParams.get("color") || "");

  useEffect(() => {
    setMinPrice(searchParams.get("minPrice") || "");
    setMaxPrice(searchParams.get("maxPrice") || "");
    setBrand(searchParams.get("brand") || "");
    setSize(searchParams.get("size") || "");
    setColor(searchParams.get("color") || "");
  }, [searchParams]);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const activeCategory = categories.find(c => c._id === categoryParam) || null;

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const query = searchParams.toString();
        const result = await api.get(`/products?${query}`) as PaginatedProducts;
        setProducts(result.data || []);
      } catch (error) {
        console.error("Failed to fetch products", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchParams]);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page"); // Reset pagination
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleApplyAdvancedFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (minPrice) params.set("minPrice", minPrice); else params.delete("minPrice");
    if (maxPrice) params.set("maxPrice", maxPrice); else params.delete("maxPrice");
    if (brand) params.set("brand", brand); else params.delete("brand");
    if (size) params.set("size", size); else params.delete("size");
    if (color) params.set("color", color); else params.delete("color");
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="bg-muted/30 min-h-screen pb-16 pt-6">
      <div className="container mx-auto px-4">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-primary">Trang chủ</Link>
          <span>/</span>
          <span className="text-foreground font-medium">
            {qParam
              ? `Kết quả: "${qParam}"`
              : activeCategory
                ? activeCategory.name
                : "Tất cả sản phẩm"}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* LEFT SIDEBAR: Filters */}
          <div className="w-full lg:w-1/4 xl:w-1/5 flex flex-col gap-6">
            
            {/* Category Filter */}
            <div className="bg-white p-5 rounded-2xl border border-border">
              <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                <span>📑</span> Danh Mục
              </h3>
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => updateFilter("category", "")}
                  className={`text-left text-sm py-1.5 transition-colors ${!categoryParam ? 'text-primary font-bold' : 'text-muted-foreground hover:text-primary'}`}
                >
                  Tất cả danh mục
                </button>
                {categories.map(cat => (
                  <button 
                    key={cat._id} 
                    onClick={() => updateFilter("category", cat._id)}
                    className={`text-left text-sm py-1.5 flex items-center justify-between transition-colors ${categoryParam === cat._id ? 'text-primary font-bold' : 'text-muted-foreground hover:text-primary'}`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-xs bg-muted px-2 py-0.5 rounded-full">{cat.count || 0}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Advanced Filters */}
            <div className="bg-white p-5 rounded-2xl border border-border">
              <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                <span>🔍</span> Lọc Nâng Cao
              </h3>
              
              <form onSubmit={(e) => { e.preventDefault(); handleApplyAdvancedFilters(); }} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Thương hiệu</label>
                  <input 
                    type="text" 
                    list="brands-list"
                    placeholder="VD: Zara, H&M" 
                    className="w-full h-9 px-3 text-sm border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                  />
                  <datalist id="brands-list">
                    {brandsList.map((a, i) => <option key={i} value={a} />)}
                  </datalist>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Kích cỡ (Size)</label>
                    <input 
                      type="text" 
                      placeholder="VD: S, M, XL" 
                      className="w-full h-9 px-3 text-sm border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Màu sắc</label>
                    <input 
                      type="text" 
                      placeholder="VD: Đen, Trắng" 
                      className="w-full h-9 px-3 text-sm border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Khoảng giá</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="number" 
                      placeholder="Từ" 
                      className="w-full h-9 px-3 text-sm border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                    />
                    <span className="text-muted-foreground">-</span>
                    <input 
                      type="number" 
                      placeholder="Đến" 
                      className="w-full h-9 px-3 text-sm border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full mt-2">Áp dụng bộ lọc</Button>
              </form>
            </div>

          </div>

          {/* RIGHT MAIN AREA: Products Grid */}
          <div className="w-full lg:w-3/4 xl:w-4/5 flex flex-col gap-6">
            
            {/* Top Toolbar */}
            <div className="bg-white p-4 rounded-2xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h1 className="text-xl font-bold text-foreground">
                {qParam
                  ? `Tìm kiếm: "${qParam}"`
                  : activeCategory
                    ? `Sản phẩm ${activeCategory.name}`
                    : "Tất cả sản phẩm"}
              </h1>
              
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground whitespace-nowrap">Sắp xếp theo</span>
                <select 
                  value={sortParam}
                  onChange={(e) => updateFilter("sort", e.target.value)}
                  className="h-9 px-3 text-sm border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary bg-transparent"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="price_asc">Giá: Thấp đến Cao</option>
                  <option value="price_desc">Giá: Cao đến Thấp</option>
                  <option value="popular">Bán chạy nhất</option>
                </select>
              </div>
            </div>

            {/* Grid */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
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
                    imageUrl={getProductImageUrl(product, 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800')}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white p-12 rounded-2xl border border-border text-center flex flex-col items-center justify-center">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-foreground mb-2">Không tìm thấy sản phẩm nào</h3>
                <p className="text-muted-foreground">Thử điều chỉnh lại bộ lọc hoặc thay đổi từ khóa tìm kiếm xem sao.</p>
                <Button variant="outline" className="mt-6" onClick={() => router.push('/products')}>Xóa tất cả bộ lọc</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
