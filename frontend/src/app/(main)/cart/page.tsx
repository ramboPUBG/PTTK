"use client";

import { useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { getBookImageUrl } from "@/types";

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated, hasHydrated } = useAuthStore();
  const {
    items: cart,
    isLoading,
    fetchCart,
    updateItemQuantity,
    removeItem,
    toggleItemSelection,
  } = useCartStore();

  useEffect(() => {
    if (!hasHydrated) return;
    if (!isAuthenticated) {
      router.push("/login?redirect=/cart");
      return;
    }
    fetchCart();
  }, [fetchCart, hasHydrated, isAuthenticated, router]);

  const selectedItems = useMemo(
    () => cart.flatMap((group) => group.items).filter((item) => item.selected),
    [cart],
  );

  const totalAmount = selectedItems.reduce(
    (sum, item) => sum + item.bookId.sellingPrice * item.quantity,
    0,
  );
  const totalOriginalAmount = selectedItems.reduce(
    (sum, item) =>
      sum + (item.bookId.originalPrice || item.bookId.sellingPrice) * item.quantity,
    0,
  );
  const discount = totalOriginalAmount - totalAmount;

  const handleUpdateQuantity = (itemId: string, currentQty: number, delta: number) => {
    const newQty = currentQty + delta;
    if (newQty < 1) return;
    updateItemQuantity(itemId, newQty);
  };

  const handleRemove = (itemId: string) => {
    if (confirm("Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?")) {
      removeItem(itemId);
    }
  };

  const handleToggleSeller = (sellerIndex: number, checked: boolean) => {
    cart[sellerIndex]?.items.forEach((item) => toggleItemSelection(item._id, checked));
  };

  const handleCheckout = () => {
    const orderGroups = cart
      .map((group) => ({
        sellerId: group.sellerId?._id || "",
        sellerName: group.sellerId?.fullName || "Người bán",
        items: group.items
          .filter((item) => item.selected)
          .map((item) => ({
            cartItemId: item._id,
            id: item.bookId._id,
            title: item.bookId.title,
            price: item.bookId.sellingPrice,
            quantity: item.quantity,
            imageUrl: getBookImageUrl(item.bookId),
          })),
      }))
      .filter((group) => group.sellerId && group.items.length > 0);

    if (orderGroups.length === 0) return;
    localStorage.setItem("checkout_session", JSON.stringify(orderGroups));
    router.push("/checkout");
  };

  if (!hasHydrated || isLoading) {
    return (
      <div className="min-h-screen bg-muted/30">
        <div className="container mx-auto px-4 py-16 text-center text-muted-foreground">
          Đang tải giỏ hàng...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-16">
      <div className="border-b border-border bg-white">
        <div className="container mx-auto px-4 py-5">
          <h1 className="text-2xl font-bold text-foreground">Giỏ hàng của bạn</h1>
        </div>
      </div>

      <div className="container mx-auto mt-6 px-4">
        {cart.length === 0 ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-lg border border-border bg-white p-8 text-center">
            <ShoppingBag className="mb-5 h-16 w-16 text-muted-foreground/40" />
            <h2 className="mb-2 text-xl font-bold text-foreground">Giỏ hàng trống</h2>
            <p className="mb-6 max-w-md text-muted-foreground">
              Bạn chưa có sản phẩm nào trong giỏ hàng. Hãy khám phá thêm sách phù hợp với mình.
            </p>
            <Button onClick={() => router.push("/books")} size="lg">
              Tiếp tục mua sắm
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="flex flex-1 flex-col gap-4">
              {cart.map((group, idx) => {
                const checkedCount = group.items.filter((item) => item.selected).length;
                const allChecked = checkedCount === group.items.length && group.items.length > 0;
                const someChecked = checkedCount > 0 && !allChecked;

                return (
                  <section key={group.sellerId?._id || idx} className="rounded-lg border border-border bg-white p-4 md:p-5">
                    <div className="mb-4 flex items-center gap-3 border-b border-border pb-3">
                      <input
                        type="checkbox"
                        checked={allChecked}
                        ref={(input) => {
                          if (input) input.indeterminate = someChecked;
                        }}
                        onChange={(event) => handleToggleSeller(idx, event.target.checked)}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                        aria-label={`Chọn tất cả sản phẩm của ${group.sellerId?.fullName || "người bán"}`}
                      />
                      <div className="font-semibold text-foreground">
                        {group.sellerId?.fullName || "Người bán"}
                      </div>
                    </div>

                    <div className="flex flex-col gap-5">
                      {group.items.map((item) => (
                        <div key={item._id} className="grid grid-cols-[auto_80px_1fr] gap-3 sm:grid-cols-[auto_96px_1fr] sm:gap-4">
                          <div className="pt-2">
                            <input
                              type="checkbox"
                              checked={item.selected || false}
                              onChange={(event) => toggleItemSelection(item._id, event.target.checked)}
                              className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                              aria-label={`Chọn ${item.bookId.title}`}
                            />
                          </div>

                          <Link
                            href={`/books/${item.bookId._id}`}
                            className="relative h-24 overflow-hidden rounded-md border border-border bg-muted sm:h-32"
                          >
                            {getBookImageUrl(item.bookId) ? (
                              <Image
                                src={getBookImageUrl(item.bookId)}
                                alt={item.bookId.title}
                                fill
                                sizes="(max-width: 640px) 80px, 96px"
                                className="object-cover"
                                unoptimized
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                                Không có ảnh
                              </div>
                            )}
                          </Link>

                          <div className="flex min-w-0 flex-col">
                            <div className="flex items-start justify-between gap-3">
                              <Link
                                href={`/books/${item.bookId._id}`}
                                className="line-clamp-2 font-semibold text-foreground hover:text-primary"
                              >
                                {item.bookId.title}
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleRemove(item._id)}
                                className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                aria-label="Xóa sản phẩm"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>

                            <div className="mt-2">
                              <Badge variant="secondary" className="bg-muted font-normal">
                                {item.bookId.condition === "new"
                                  ? "Mới"
                                  : item.bookId.condition === "like_new"
                                    ? "Như mới"
                                    : "Đã qua sử dụng"}
                              </Badge>
                              <div className="mt-2 text-xs font-medium text-green-600">
                                Còn {item.bookId.quantity ?? 0} cuốn
                              </div>
                            </div>

                            <div className="mt-auto flex flex-col gap-3 pt-4 sm:flex-row sm:items-end sm:justify-between">
                              <div>
                                <div className="text-lg font-bold text-primary">
                                  {formatPrice(item.bookId.sellingPrice)}
                                </div>
                                {item.bookId.originalPrice > item.bookId.sellingPrice && (
                                  <div className="text-xs text-muted-foreground line-through">
                                    {formatPrice(item.bookId.originalPrice)}
                                  </div>
                                )}
                              </div>

                              <div className="flex h-9 w-fit items-center rounded-md border border-border">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQuantity(item._id, item.quantity, -1)}
                                  className="h-full px-3 hover:bg-muted disabled:opacity-40"
                                  disabled={item.quantity <= 1}
                                  aria-label="Giảm số lượng"
                                >
                                  -
                                </button>
                                <div className="h-full w-11 border-x border-border text-center text-sm font-medium leading-9">
                                  {item.quantity}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQuantity(item._id, item.quantity, 1)}
                                  className="h-full px-3 hover:bg-muted"
                                  disabled={item.quantity >= (item.bookId.quantity ?? 0)}
                                  aria-label="Tăng số lượng"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>

            <aside className="w-full flex-shrink-0 lg:w-80">
              <div className="sticky top-24 rounded-lg border border-border bg-white p-5">
                <h2 className="mb-4 text-lg font-bold text-foreground">Tổng quan đơn hàng</h2>
                <div className="mb-4 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tạm tính ({selectedItems.length} SP)</span>
                    <span className="font-medium">{formatPrice(totalOriginalAmount)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Giảm giá</span>
                      <span className="font-medium">- {formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex items-end justify-between border-t border-border pt-3">
                    <span className="font-bold">Tổng tiền</span>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">{formatPrice(totalAmount)}</div>
                      <div className="mt-1 text-xs text-muted-foreground">Chưa bao gồm phí vận chuyển</div>
                    </div>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  disabled={selectedItems.length === 0}
                  onClick={handleCheckout}
                >
                  Mua hàng ({selectedItems.length})
                </Button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
