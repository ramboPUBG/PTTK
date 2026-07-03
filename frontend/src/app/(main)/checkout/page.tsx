"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/stores/authStore";
import api from "@/services/api";

interface CheckoutItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  imageUrl: string;
  size?: string;
  color?: string;
}

interface CheckoutGroup {
  items: CheckoutItem[];
}

interface Voucher {
  _id: string;
  code: string;
  description: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderValue: number;
}

function getErrorMessage(err: unknown, fallback: string) {
  if (typeof err === "object" && err !== null && "response" in err) {
    const response = (err as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message || fallback;
  }
  return fallback;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [checkoutData, setCheckoutData] = useState<CheckoutGroup[]>([]);
  const [loading, setLoading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [error, setError] = useState("");
  
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [voucherCode, setVoucherCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);

  useEffect(() => {
    setMounted(true);
    if (user) {
      setFullName(user.fullName || "");
    }
    const session = localStorage.getItem("checkout_session");
    if (session) {
      const parsedSession = JSON.parse(session);
      setCheckoutData(parsedSession);
      
      // Fetch active vouchers
      api.get("/vouchers/active").then((res: any) => {
        if (res && res.data) {
          setVouchers(res.data);
        }
      }).catch(() => {
        // ignore
      });
    } else {
      router.push("/cart");
    }
  }, [user, router]);

  if (!mounted || !isAuthenticated) return null;

  let totalItems = 0;
  let totalPrice = 0;
  
  checkoutData.forEach(group => {
    group.items.forEach((item) => {
      totalItems += item.quantity;
      totalPrice += item.price * item.quantity;
    });
  });

  const applyVoucher = async () => {
    if (!voucherCode) return;
    
    try {
      const res = await api.post("/vouchers/validate", {
        code: voucherCode,
        orderValue: totalPrice
      }) as any;

      if (res && res.data && res.data.valid) {
        setDiscountAmount(res.data.discountAmount);
        alert(`Áp dụng mã thành công! Bạn được giảm ${formatPrice(res.data.discountAmount)}`);
      } else if (res && res.valid) {
        setDiscountAmount(res.discountAmount);
        alert(`Áp dụng mã thành công! Bạn được giảm ${formatPrice(res.discountAmount)}`);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Mã không hợp lệ hoặc đã hết hạn");
      setDiscountAmount(0);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !address) {
      setError("Vui lòng điền đầy đủ thông tin giao hàng");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // In a single shop, we can just send the items and the total
      const items = checkoutData[0].items.map((item) => ({
        productId: item.id,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      }));

      const payload = {
        items,
        totalAmount: totalPrice,
        voucherCode: voucherCode || undefined,
        shippingAddress: { fullName, phone, address },
        paymentMethod
      };

      const res = await api.post("/orders", payload) as any;
      
      // Clean up session and go to success
      localStorage.removeItem("checkout_session");

      if (paymentMethod === "VNPAY" && (res.paymentUrl || res.data?.paymentUrl)) {
        window.location.href = res.paymentUrl || res.data.paymentUrl;
        return;
      }
      
      router.push(`/checkout/success?method=${paymentMethod}&amount=${totalPrice - discountAmount}`);

    } catch (err: unknown) {
      console.error(err);
      setError(getErrorMessage(err, "Có lỗi xảy ra khi đặt hàng."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-muted/30 min-h-screen pb-24 pt-6">
      <div className="container mx-auto px-4 max-w-5xl">
        <h1 className="text-2xl font-bold text-foreground mb-6">Thanh toán</h1>

        {error && (
          <div className="bg-destructive/10 text-destructive p-4 rounded-xl mb-6 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handlePlaceOrder} className="flex flex-col lg:flex-row gap-6">
          {/* LEFT: Shipping Info & Payment */}
          <div className="flex-1 flex flex-col gap-6">
            {/* Address */}
            <div className="bg-white p-6 rounded-2xl border border-border">
              <h2 className="text-lg font-bold text-foreground mb-4">Địa chỉ giao hàng</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Họ và tên người nhận</label>
                  <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full h-10 px-3 border border-border rounded-md" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Số điện thoại</label>
                  <input type="text" value={phone} onChange={e => setPhone(e.target.value)} className="w-full h-10 px-3 border border-border rounded-md" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Địa chỉ chi tiết</label>
                  <textarea value={address} onChange={e => setAddress(e.target.value)} className="w-full p-3 border border-border rounded-md min-h-[80px]" required placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố" />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white p-6 rounded-2xl border border-border">
              <h2 className="text-lg font-bold text-foreground mb-4">Phương thức thanh toán</h2>
              <div className="flex flex-col gap-3">
                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer ${paymentMethod === 'COD' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  <input type="radio" name="payment" value="COD" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} className="w-4 h-4 text-primary" />
                  <div>
                    <div className="font-bold">Thanh toán khi nhận hàng (COD)</div>
                    <div className="text-sm text-muted-foreground">Thanh toán bằng tiền mặt khi nhận được hàng.</div>
                  </div>
                </label>
                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer ${paymentMethod === 'BANK_TRANSFER' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  <input type="radio" name="payment" value="BANK_TRANSFER" checked={paymentMethod === 'BANK_TRANSFER'} onChange={() => setPaymentMethod('BANK_TRANSFER')} className="w-4 h-4 text-primary" />
                  <div>
                    <div className="font-bold">Chuyển khoản ngân hàng</div>
                    <div className="text-sm text-muted-foreground">Chuyển khoản trực tiếp. Đơn hàng sẽ được xử lý ngay sau khi nhận được thanh toán.</div>
                  </div>
                </label>
                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer ${paymentMethod === 'VNPAY' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  <input type="radio" name="payment" value="VNPAY" checked={paymentMethod === 'VNPAY'} onChange={() => setPaymentMethod('VNPAY')} className="w-4 h-4 text-primary" />
                  <div>
                    <div className="font-bold">Thanh toán qua VNPAY</div>
                    <div className="text-sm text-muted-foreground">Thanh toán trực tuyến nhanh chóng, an toàn qua ví VNPAY hoặc thẻ ATM.</div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* RIGHT: Order Summary */}
          <div className="w-full lg:w-5/12">
            <div className="bg-white p-6 rounded-2xl border border-border sticky top-24">
              <h2 className="text-lg font-bold text-foreground mb-4">Thông tin đơn hàng</h2>
              
              <div className="flex flex-col gap-4 mb-6 max-h-[400px] overflow-y-auto pr-2">
                {checkoutData.map((group, idx) => (
                  <div key={idx} className="border-b border-border pb-4 last:border-0 last:pb-0">
                    <div className="flex flex-col gap-3">
                      {group.items.map((item, iIdx) => (
                        <div key={iIdx} className="flex gap-3">
                          <div className="relative w-12 h-16 bg-muted rounded overflow-hidden flex-shrink-0">
                            <Image
                              src={item.imageUrl}
                              alt={item.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                          <div className="flex-1 text-sm">
                            <div className="line-clamp-2 leading-tight mb-1">{item.title}</div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                              {item.color && <span>Màu: {item.color}</span>}
                              {item.color && item.size && <span>|</span>}
                              {item.size && <span>Size: {item.size}</span>}
                            </div>
                            <div className="text-muted-foreground text-xs">SL: {item.quantity}</div>
                            <div className="font-medium text-foreground">{formatPrice(item.price)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mb-4">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Mã giảm giá" 
                    className="flex-1 h-9 px-3 text-sm border border-border rounded-lg uppercase"
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  />
                  <button 
                    type="button" 
                    onClick={applyVoucher}
                    className="px-4 h-9 text-sm bg-primary/10 text-primary rounded-lg font-medium hover:bg-primary/20 transition-colors"
                  >
                    Áp dụng
                  </button>
                </div>

                {vouchers.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {vouchers.map(v => (
                      <div 
                        key={v._id} 
                        onClick={() => {
                          setVoucherCode(v.code);
                        }}
                        className="text-xs bg-orange-50 border border-orange-200 text-orange-700 px-2 py-1.5 rounded cursor-pointer hover:bg-orange-100 flex items-center gap-1 transition-colors"
                        title={v.description}
                      >
                        <span className="font-bold">{v.code}</span>
                        <span className="opacity-80 border-l border-orange-300 pl-1 ml-1 text-[10px]">
                          {v.discountType === 'percent' ? `-${v.discountValue}%` : `-${v.discountValue / 1000}k`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 pt-4 border-t border-border text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tạm tính ({totalItems} sp)</span>
                  <span className="font-medium">{formatPrice(totalPrice)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Giảm giá</span>
                    <span className="font-medium text-green-600">-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phí vận chuyển</span>
                  <span className="font-medium text-green-600">Miễn phí</span>
                </div>
              </div>

              <div className="flex justify-between items-end mb-6 pt-4 border-t border-border">
                <span className="font-bold text-foreground">Tổng cộng</span>
                <span className="text-2xl font-bold text-primary">{formatPrice(totalPrice - discountAmount)}</span>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? "Đang xử lý..." : "Đặt hàng ngay"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
