"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface Variant {
  size: string;
  color: string;
  stock: number;
}

interface Product {
  _id: string;
  title: string;
  variants: Variant[];
  totalStock: number;
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const res = await api.get("/products") as any;
        setProducts(res.data || []);
      } catch (err) {
        console.error("Failed to fetch inventory", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInventory();
  }, []);

  if (loading) return <div>Đang tải kho hàng...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Quản lý tồn kho</h1>
      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="px-6 py-3 font-medium text-muted-foreground">Sản phẩm</th>
              <th className="px-6 py-3 font-medium text-muted-foreground">Tổng tồn kho</th>
              <th className="px-6 py-3 font-medium text-muted-foreground">Chi tiết biến thể (Size/Màu)</th>
              <th className="px-6 py-3 font-medium text-muted-foreground">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((product) => (
              <tr key={product._id} className="hover:bg-muted/50">
                <td className="px-6 py-4 font-medium">{product.title}</td>
                <td className="px-6 py-4 font-bold text-primary">{product.totalStock}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    {product.variants?.map((v, i) => (
                      <div key={i} className="flex justify-between w-48 text-xs bg-muted p-1 rounded">
                        <span>{v.size} - {v.color}</span>
                        <span className="font-bold">{v.stock}</span>
                      </div>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <Button variant="outline" size="sm">Nhập hàng</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
