"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";
import { Button } from "@/components/ui/Button";

interface Shipping {
  _id: string;
  orderId: any;
  trackingNumber: string;
  carrier: string;
  status: string;
  estimatedDeliveryDate: string;
}

export default function ShippingPage() {
  const [shippings, setShippings] = useState<Shipping[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShippings = async () => {
      try {
        const res = await api.get("/shipping") as any;
        setShippings(res.data || []);
      } catch (err) {
        console.error("Failed to fetch shipping", err);
      } finally {
        setLoading(false);
      }
    };
    fetchShippings();
  }, []);

  if (loading) return <div>Đang tải vận đơn...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Quản lý giao vận</h1>
      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="px-6 py-3 font-medium text-muted-foreground">Mã đơn hàng</th>
              <th className="px-6 py-3 font-medium text-muted-foreground">Mã vận đơn</th>
              <th className="px-6 py-3 font-medium text-muted-foreground">Đơn vị VC</th>
              <th className="px-6 py-3 font-medium text-muted-foreground">Trạng thái</th>
              <th className="px-6 py-3 font-medium text-muted-foreground">Dự kiến giao</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shippings.map((ship) => (
              <tr key={ship._id} className="hover:bg-muted/50">
                <td className="px-6 py-4 font-medium">{ship.orderId?._id || ship.orderId}</td>
                <td className="px-6 py-4 font-bold">{ship.trackingNumber || 'N/A'}</td>
                <td className="px-6 py-4">{ship.carrier}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs font-bold">
                    {ship.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {ship.estimatedDeliveryDate ? new Date(ship.estimatedDeliveryDate).toLocaleDateString("vi-VN") : "N/A"}
                </td>
              </tr>
            ))}
            {shippings.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                  Chưa có vận đơn nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
