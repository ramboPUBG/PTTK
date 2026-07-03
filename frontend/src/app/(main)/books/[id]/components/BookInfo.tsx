"use client";

import { useState } from "react";
import { Package, ShoppingCart, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import api from "@/services/api";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { Book, getBookImageUrl } from "@/types";

interface BookInfoProps {
  book: Book;
  id: string;
}

export function BookInfo({ book, id }: BookInfoProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { fetchCart } = useCartStore();
  const [isAdded, setIsAdded] = useState(false);
  const [showParticle, setShowParticle] = useState(false);
  const stock = book.quantity ?? 0;
  const isOutOfStock = stock <= 0;

  const requireLogin = () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/books/${id}`);
      return false;
    }
    return true;
  };

  const handleAddToCart = async () => {
    if (!requireLogin() || isOutOfStock) return;

    try {
      await api.post("/cart/items", { bookId: id, quantity: 1 });
      setIsAdded(true);
      setShowParticle(true);
      await fetchCart();

      setTimeout(() => setShowParticle(false), 800);
      setTimeout(() => setIsAdded(false), 2000);
    } catch (error) {
      console.error("Lỗi thêm vào giỏ hàng", error);
    }
  };

  const handleBuyNow = () => {
    if (!requireLogin() || isOutOfStock) return;

    localStorage.setItem(
      "checkout_session",
      JSON.stringify([
        {
          sellerId: book.sellerId?._id || "",
          sellerName: book.sellerId?.fullName || book.sellerId?.name || "Người bán",
          items: [
            {
              id: book._id,
              title: book.title,
              price: book.sellingPrice,
              quantity: 1,
              imageUrl: getBookImageUrl(book),
            },
          ],
        },
      ]),
    );
    router.push("/checkout");
  };

  const conditionLabels: Record<string, string> = {
    new: "Mới",
    like_new: "Như mới",
    good: "Rất tốt",
    fair: "Khá",
    poor: "Cũ",
    worn: "Cũ",
  };

  const discount = book.originalPrice
    ? Math.round((1 - book.sellingPrice / book.originalPrice) * 100)
    : 0;

  return (
    <div className="flex w-full flex-col md:w-7/12">
      <div className="mb-2">
        <Badge variant="secondary" className="mb-2 border-none bg-secondary/10 text-secondary">
          Tình trạng: {conditionLabels[book.condition] || "Không xác định"}
        </Badge>
      </div>

      <h1 className="mb-4 text-2xl font-bold leading-tight text-foreground">{book.title}</h1>

      <div className="mb-5 border-b border-border pb-5 text-sm text-muted-foreground">
        <div>
          Tác giả: <span className="font-medium text-foreground">{book.author}</span>
        </div>
        <div className={`mt-3 flex items-center gap-2 font-medium ${isOutOfStock ? "text-red-500" : "text-green-600"}`}>
          <Package className="h-4 w-4" />
          {isOutOfStock ? "Hết hàng" : `Còn ${stock} cuốn trong kho`}
        </div>
      </div>

      <div className="mb-6 rounded-lg bg-primary/5 p-4">
        <div className="mb-1 flex items-end gap-3">
          <span className="text-3xl font-bold text-primary">{formatPrice(book.sellingPrice)}</span>
          {book.originalPrice && (
            <span className="mb-1 text-muted-foreground line-through">
              {formatPrice(book.originalPrice)}
            </span>
          )}
        </div>
        {discount > 0 && (
          <div className="mt-1 text-sm font-medium text-secondary">
            Tiết kiệm {formatPrice(book.originalPrice - book.sellingPrice)} ({discount}%) so với giá gốc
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
          <ShoppingCart className="h-4 w-4" />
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
    </div>
  );
}
