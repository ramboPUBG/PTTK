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
  const [qrModal, setQrModal] = useState<{
    isOpen: boolean;
    qrUrl: string;
    maGiaoDich: string;
  }>({ isOpen: false, qrUrl: '', maGiaoDich: '' });

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [error, setError] = useState("");
  
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [voucherCode, setVoucherCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(300);

  const [shippingProviders, setShippingProviders] = useState<any[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<any>(null);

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
      }).catch(() => {});
      
      // Fetch shipping providers
      api.get("/shipping/providers/active").then((res: any) => {
        if (res && res.data) {
          setShippingProviders(res.data);
          if (res.data.length > 0) {
            setSelectedProvider(res.data[0]); // Select first one by default
          }
        }
      }).catch(() => {});
    } else {
      router.push("/cart");
    }
  }, [user, router]);

  let totalItems = 0;
  let totalPrice = 0;
  
  checkoutData.forEach(group => {
    group.items.forEach((item) => {
      totalItems += item.quantity;
      totalPrice += item.price * item.quantity;
    });
  });
  
  const shippingFee = selectedProvider ? selectedProvider.baseFee : 0;
  const finalPrice = totalPrice - discountAmount + shippingFee;

  // Polling QR status
  useEffect(() => {
    if (!qrModal.isOpen || !qrModal.maGiaoDich) return;

    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/payments/check-qr/${qrModal.maGiaoDich}`) as any;
        if (res?.data?.trangThai === 'COMPLETED') {
          clearInterval(interval);
          setQrModal(prev => ({ ...prev, isOpen: false }));
          router.push(`/checkout/success?method=${paymentMethod}&amount=${finalPrice}`);
        } else if (res?.data?.trangThai === 'EXPIRED') {
          clearInterval(interval);
          setQrModal(prev => ({ ...prev, isOpen: false }));
          setError("Phiên thanh toán đã hết hạn, vui lòng thử lại.");
        }
      } catch (err) {
        console.error("Lỗi kiểm tra phiên QR:", err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [qrModal, router, paymentMethod, finalPrice]);

  // QR Modal Countdown
  useEffect(() => {
    if (!qrModal.isOpen) {
      setTimeLeft(300);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setQrModal(prevModal => ({ ...prevModal, isOpen: false }));
          setError("Phiên thanh toán đã hết hạn, vui lòng thử lại.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [qrModal.isOpen]);

  if (!mounted || !isAuthenticated) return null;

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
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        size: item.size || '',
        color: item.color || '',
        imageUrl: item.imageUrl,
      }));

      const payload = {
        items,
        totalAmount: finalPrice,
        voucherCode: voucherCode || undefined,
        shippingAddress: { fullName, phone, address },
        paymentMethod,
        shippingProviderId: selectedProvider?._id, // Add shipping provider if backend wants it
        shippingFee
      };

      const res = await api.post("/orders", payload) as any;
      
      // Clean up session and go to success
      localStorage.removeItem("checkout_session");

      if (paymentMethod === "VNPAY" && (res.paymentUrl || res.data?.paymentUrl)) {
        window.location.href = res.paymentUrl || res.data.paymentUrl;
        return;
      }
      
      if (res.paymentInfo) {
        setQrModal({
          isOpen: true,
          qrUrl: res.paymentInfo.qrCodeUrl,
          maGiaoDich: res.paymentInfo.maGiaoDich
        });
        return;
      }
      
      router.push(`/checkout/success?method=${paymentMethod}&amount=${finalPrice}`);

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

            {/* Shipping Providers */}
            {shippingProviders.length > 0 && (
              <div className="bg-white p-6 rounded-2xl border border-border">
                <h2 className="text-lg font-bold text-foreground mb-4">Đơn vị vận chuyển</h2>
                <div className="flex flex-col gap-3">
                  {shippingProviders.map((provider) => (
                    <label 
                      key={provider._id} 
                      className={`flex items-center gap-4 p-4 border rounded-xl cursor-pointer transition-colors ${selectedProvider?._id === provider._id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                    >
                      <input 
                        type="radio" 
                        name="shippingProvider" 
                        checked={selectedProvider?._id === provider._id} 
                        onChange={() => setSelectedProvider(provider)} 
                        className="w-4 h-4 text-primary" 
                      />
                      {provider.logo && (
                        <div className="w-16 h-10 relative bg-white border rounded p-1 flex-shrink-0">
                          <Image src={provider.logo} alt={provider.name} fill className="object-contain" unoptimized />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="font-bold flex items-center justify-between">
                          {provider.name}
                          <span className="text-primary">{formatPrice(provider.baseFee)}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Thời gian dự kiến: {provider.estimatedDays}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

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

                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer ${paymentMethod === 'VNPAY' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  <input type="radio" name="payment" value="VNPAY" checked={paymentMethod === 'VNPAY'} onChange={() => setPaymentMethod('VNPAY')} className="w-4 h-4 text-primary" />
                  <div>
                    <div className="font-bold">Thanh toán qua VNPAY</div>
                    <div className="text-sm text-muted-foreground">Thanh toán trực tuyến nhanh chóng, an toàn qua ví VNPAY hoặc thẻ ATM.</div>
                  </div>
                </label>
                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer ${paymentMethod === 'MOMO' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  <input type="radio" name="payment" value="MOMO" checked={paymentMethod === 'MOMO'} onChange={() => setPaymentMethod('MOMO')} className="w-4 h-4 text-primary" />
                  <div>
                    <div className="font-bold">Ví điện tử MoMo</div>
                    <div className="text-sm text-muted-foreground">Thanh toán tiện lợi qua ứng dụng MoMo.</div>
                  </div>
                </label>
                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer ${paymentMethod === 'ZALOPAY' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  <input type="radio" name="payment" value="ZALOPAY" checked={paymentMethod === 'ZALOPAY'} onChange={() => setPaymentMethod('ZALOPAY')} className="w-4 h-4 text-primary" />
                  <div>
                    <div className="font-bold">Ví điện tử ZaloPay</div>
                    <div className="text-sm text-muted-foreground">Thanh toán dễ dàng qua ZaloPay.</div>
                  </div>
                </label>
                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer ${paymentMethod === 'QR_CODE' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  <input type="radio" name="payment" value="QR_CODE" checked={paymentMethod === 'QR_CODE'} onChange={() => setPaymentMethod('QR_CODE')} className="w-4 h-4 text-primary" />
                  <div>
                    <div className="font-bold">Quét mã QR Ngân hàng (VietQR)</div>
                    <div className="text-sm text-muted-foreground">Hỗ trợ tất cả ứng dụng ngân hàng quét mã QR.</div>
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
              
              <div className="flex flex-col gap-2 pt-4 border-t border-border text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tạm tính ({totalItems} sp)</span>
                  <span className="font-medium">{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phí vận chuyển</span>
                  <span className="font-medium text-foreground">{shippingFee > 0 ? formatPrice(shippingFee) : 'Miễn phí'}</span>
                </div>
              </div>

              <div className="flex justify-between items-end mb-6 pt-4 border-t border-border">
                <span className="font-bold text-foreground">Tổng cộng</span>
                <span className="text-2xl font-bold text-primary">{formatPrice(finalPrice)}</span>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? "Đang xử lý..." : "Đặt hàng ngay"}
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* QR Code Modal */}
      {qrModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-white p-8 rounded-2xl max-w-md w-full flex flex-col items-center">
            <h2 className="text-xl font-bold mb-2">Thanh toán {paymentMethod}</h2>
            <p className="text-sm text-muted-foreground text-center mb-4">
              Mở ứng dụng thanh toán trên điện thoại và quét mã QR bên dưới. Hệ thống sẽ tự động xác nhận sau khi bạn thanh toán.
            </p>
            <div className="font-bold text-red-500 mb-4 text-lg">
              Thời gian còn lại: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </div>
            <div className="relative w-64 h-64 border p-2 rounded-xl bg-white shadow-sm mb-6">
              <Image src={qrModal.qrUrl} alt="QR Code" fill className="object-contain p-2" unoptimized />
            </div>
            <div className="flex gap-2 w-full">
              <Button variant="outline" className="flex-1" onClick={() => setQrModal({ isOpen: false, qrUrl: '', maGiaoDich: '' })}>Hủy</Button>
              <Button className="flex-1" disabled>Đang đợi thanh toán...</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
