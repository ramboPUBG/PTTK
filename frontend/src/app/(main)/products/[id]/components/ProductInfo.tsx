"use client";

import { useState } from "react";
import { Package, ShoppingCart, Zap, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import api from "@/services/api";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { Product, getProductImageUrl, ProductVariant, SizeGuide, ApiResponse } from "@/types";
import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { SizeGuideModal } from "@/components/ui/SizeGuideModal";
import { useFetch } from "@/hooks/useFetch";

interface ProductInfoProps {
  product: Product;
  id: string;
}

export function ProductInfo({ product, id }: ProductInfoProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { fetchCart } = useCartStore();
  
  const [isAdded, setIsAdded] = useState(false);
  const [showParticle, setShowParticle] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  
  // Size and Color selection
  const uniqueColors = Array.from(new Map(product.variants.filter(v => v.color).map(v => [v.color, v.colorCode])).entries());
  const sizes = Array.from(new Set(product.variants.map(v => v.size).filter(Boolean)));
  
  const [selectedColor, setSelectedColor] = useState<string>(uniqueColors.length > 0 ? uniqueColors[0][0] : "");
  const [selectedSize, setSelectedSize] = useState<string>(sizes[0] || "");

  // Fetch size guide
  const categoryId = typeof product.categoryId === 'string' ? product.categoryId : product.categoryId?._id;
  const { data: sizeGuideResult } = useFetch<ApiResponse<SizeGuide>>(categoryId ? `/size-guides/category/${categoryId}` : null);
  const sizeGuide = sizeGuideResult?.data;

  // Find the exact variant based on selected size and color
  const selectedVariant = product.variants.find(
    v => v.color === selectedColor && v.size === selectedSize
  );

  const stock = selectedVariant ? selectedVariant.stock : 0;
  const isOutOfStock = stock <= 0 || !selectedVariant;

  const requireLogin = () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/products/${id}`);
      return false;
    }
    return true;
  };

  const handleAddToCart = async () => {
    if (!requireLogin() || isOutOfStock || !selectedVariant) return;

    try {
      await api.post("/cart/items", { 
        productId: id, 
        quantity: 1,
        size: selectedSize,
        color: selectedColor
      });
      setIsAdded(true);
      setShowParticle(true);
      await fetchCart();

      setTimeout(() => setShowParticle(false), 800);
      setTimeout(() => setIsAdded(false), 2000);
    } catch (error) {
      console.error("Lỗi thêm vào giỏ hàng", error);
      alert("Có lỗi xảy ra khi thêm vào giỏ hàng. Vui lòng thử lại.");
    }
  };

  const handleBuyNow = () => {
    if (!requireLogin() || isOutOfStock || !selectedVariant) return;

    localStorage.setItem(
      "checkout_session",
      JSON.stringify([
        {
          items: [
            {
              id: product._id,
              title: product.title,
              price: product.sellingPrice,
              quantity: 1,
              size: selectedSize,
              color: selectedColor,
              imageUrl: getProductImageUrl(product),
            },
          ],
        },
      ]),
    );
    router.push("/checkout");
  };

  const discount = product.originalPrice && product.originalPrice > product.sellingPrice
    ? Math.round((1 - product.sellingPrice / product.originalPrice) * 100)
    : 0;

  return (
    <div className="flex w-full flex-col md:w-7/12">
      <h1 className="mb-2 text-2xl font-bold leading-tight text-foreground">{product.title}</h1>
      
      {product.brand && (
        <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold mb-4">
          {product.brand}
        </div>
      )}

      <div className="mb-5 border-b border-border pb-5 text-sm text-muted-foreground">
        <div className={`mt-3 flex items-center gap-2 font-medium ${isOutOfStock ? "text-red-500" : "text-green-600"}`}>
          <Package className="h-4 w-4" />
          {isOutOfStock ? "Hết hàng" : `Còn ${stock} sản phẩm trong kho`}
        </div>
      </div>

      <div className="mb-6 rounded-lg bg-primary/5 p-4">
        <div className="flex items-end gap-3 mb-2">
          <span className="text-3xl font-bold text-primary">{formatPrice(product.sellingPrice)}</span>
          {product.originalPrice && product.originalPrice > product.sellingPrice && (
            <span className="text-lg text-muted-foreground line-through mb-1">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>
        
        {discount > 0 && product.originalPrice && (
          <div className="text-sm font-medium text-destructive bg-destructive/10 inline-block px-3 py-1 rounded-full">
            Tiết kiệm {formatPrice(product.originalPrice - product.sellingPrice)} ({discount}%)
          </div>
        )}
      </div>

      {/* Variant Selection */}
      <div className="mb-6 space-y-5">
        {uniqueColors.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold mb-3">Màu sắc: <span className="text-muted-foreground font-normal">{selectedColor}</span></h3>
            <div className="flex flex-wrap gap-3">
              {uniqueColors.map(([color, code]) => (
                <div key={color} className="flex flex-col items-center gap-1">
                  <ColorSwatch
                    color={color}
                    colorCode={code}
                    selected={selectedColor === color}
                    onClick={() => setSelectedColor(color)}
                    size="lg"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {sizes.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold">Kích cỡ: <span className="text-muted-foreground font-normal">{selectedSize}</span></h3>
              <button 
                onClick={() => setIsSizeGuideOpen(true)}
                className="text-xs text-secondary hover:underline font-medium"
              >
                Hướng dẫn chọn size
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {sizes.map(size => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[3.5rem] px-3 py-2 border rounded-md text-sm font-medium text-center transition-all ${
                    selectedSize === size 
                      ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary shadow-sm' 
                      : 'border-border text-foreground hover:border-primary/50 hover:bg-muted'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="relative mt-auto flex gap-3">
        {showParticle && (
          <div className="pointer-events-none absolute -top-10 left-[15%] z-10 animate-bounce text-2xl font-bold text-primary drop-shadow-md">
            +1
          </div>
        )}
        <Button
          variant={isAdded ? "default" : "outline"}
          size="lg"
          className={`flex-1 gap-2 transition-all duration-300 ${
            isAdded
              ? "border-green-500 bg-green-500 text-white shadow-md shadow-green-500/30 hover:bg-green-600"
              : "border-primary text-primary hover:bg-primary/5"
          }`}
          onClick={handleAddToCart}
          disabled={isOutOfStock}
        >
          {isAdded ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
          {isAdded ? "Đã thêm vào giỏ" : "Thêm vào giỏ"}
        </Button>
        <Button
          size="lg"
          className="flex-1 gap-2 shadow-lg shadow-primary/30"
          onClick={handleBuyNow}
          disabled={isOutOfStock}
        >
          <Zap className="h-4 w-4" />
          Mua ngay
        </Button>
      </div>

      <SizeGuideModal 
        isOpen={isSizeGuideOpen} 
        onClose={() => setIsSizeGuideOpen(false)} 
        sizeGuide={sizeGuide} 
      />
    </div>
  );
}
