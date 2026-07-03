"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";
import { formatPrice } from "@/lib/utils";

interface Order {
  _id: string;
  buyerId: { fullName: string; email: string };
  totalAmount: number;
  orderStatus: string;
  paymentMethod: string;
  createdAt: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get("/orders/admin");
        setOrders((res as any).data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      setOrders(orders.map(o => o._id === orderId ? { ...o, orderStatus: newStatus } : o));
      alert("Cập nhật trạng thái thành công!");
    } catch (error) {
      console.error(error);
      alert("Cập nhật thất bại");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-bold mb-6">Quản lý Đơn hàng toàn hệ thống</h2>

      {loading ? (
        <div className="py-10 text-center text-gray-500">Đang tải...</div>
      ) : orders.length === 0 ? (
        <div className="py-10 text-center text-gray-500">Chưa có đơn hàng nào.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 px-4 text-muted-foreground font-medium">Mã ĐH</th>
                <th className="py-3 px-4 text-muted-foreground font-medium">Khách hàng</th>
                <th className="py-3 px-4 text-muted-foreground font-medium text-right">Tổng tiền</th>
                <th className="py-3 px-4 text-muted-foreground font-medium">Cập nhật trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4 font-mono text-sm">{order._id.slice(-8).toUpperCase()}</td>
                  <td className="py-4 px-4">
                    <p className="font-medium text-sm">{order.buyerId?.fullName || 'N/A'}</p>
                    <p className="text-xs text-muted-foreground">{order.buyerId?.email || 'N/A'}</p>
                  </td>
                  <td className="py-4 px-4 text-right font-bold text-primary">{formatPrice(order.totalAmount)}</td>
                  <td className="py-4 px-4">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleUpdateStatus(order._id, e.target.value)}
                      className="border border-border rounded px-2 py-1 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="PENDING">Chờ xử lý</option>
                      <option value="PROCESSING">Đang chuẩn bị hàng</option>
                      <option value="SHIPPED">Đang giao</option>
                      <option value="DELIVERED">Đã giao (Thành công)</option>
                      <option value="CANCELLED">Đã hủy</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
