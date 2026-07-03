"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";

interface Shipping {
  _id: string;
  orderId: any;
  trackingNumber: string;
  carrier: string;
  status: string;
  estimatedDeliveryDate: string;
}

interface ShippingProvider {
  _id: string;
  name: string;
  code: string;
  baseFee: number;
  estimatedDays: string;
  isActive: boolean;
  logo?: string;
}

export default function ShippingPage() {
  const [activeTab, setActiveTab] = useState<'shipments' | 'providers'>('providers');
  const [shippings, setShippings] = useState<Shipping[]>([]);
  const [providers, setProviders] = useState<ShippingProvider[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resShip, resProv] = await Promise.all([
          api.get("/shipping").catch(() => ({ data: [] })),
          api.get("/shipping/providers").catch(() => ({ data: [] }))
        ]) as any[];
        
        setShippings(resShip.data || []);
        setProviders(resProv.data || []);
      } catch (err) {
        console.error("Failed to fetch shipping data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div>Đang tải dữ liệu...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Quản lý giao vận</h1>
      </div>

      <div className="flex gap-4 mb-6">
        <Button 
          variant={activeTab === 'providers' ? 'default' : 'outline'} 
          onClick={() => setActiveTab('providers')}
        >
          Đơn vị vận chuyển
        </Button>
        <Button 
          variant={activeTab === 'shipments' ? 'default' : 'outline'} 
          onClick={() => setActiveTab('shipments')}
        >
          Danh sách vận đơn
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        {activeTab === 'shipments' && (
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
        )}

        {activeTab === 'providers' && (
          <table className="w-full text-left text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-3 font-medium text-muted-foreground">Logo</th>
                <th className="px-6 py-3 font-medium text-muted-foreground">Tên đơn vị</th>
                <th className="px-6 py-3 font-medium text-muted-foreground">Mã</th>
                <th className="px-6 py-3 font-medium text-muted-foreground">Phí cơ bản</th>
                <th className="px-6 py-3 font-medium text-muted-foreground">Thời gian dự kiến</th>
                <th className="px-6 py-3 font-medium text-muted-foreground">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {providers.map((prov) => (
                <tr key={prov._id} className="hover:bg-muted/50">
                  <td className="px-6 py-4">
                    {prov.logo ? (
                      <div className="relative w-16 h-8 bg-white border p-1 rounded">
                        <Image src={prov.logo} alt={prov.name} fill className="object-contain" unoptimized />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">N/A</span>
                    )}
                  </td>
                  <td className="px-6 py-4 font-bold">{prov.name}</td>
                  <td className="px-6 py-4">{prov.code}</td>
                  <td className="px-6 py-4 font-medium text-primary">{formatPrice(prov.baseFee)}</td>
                  <td className="px-6 py-4">{prov.estimatedDays || 'N/A'}</td>
                  <td className="px-6 py-4">
                    {prov.isActive ? (
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-md text-xs font-bold">Hoạt động</span>
                    ) : (
                      <span className="px-2 py-1 bg-red-100 text-red-700 rounded-md text-xs font-bold">Tạm ẩn</span>
                    )}
                  </td>
                </tr>
              ))}
              {providers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                    Chưa có đơn vị vận chuyển nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
