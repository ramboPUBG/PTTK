"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { toast } from "sonner";
import Image from "next/image";
import Link from "next/link";
import { getProductImageUrl } from "@/types";

interface Product {
  _id: string;
  title: string;
  categoryId: { name: string };
  sellingPrice: number;
  totalStock: number;
  status: string;
  images: { url: string; isMain: boolean }[];
  createdAt: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/products/admin?limit=50`);
      setProducts((res as any).data || []);
    } catch (error) {
      toast.error("Không thể tải danh sách sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success("Xóa sản phẩm thành công");
      fetchProducts();
    } catch (error) {
      toast.error("Lỗi khi xóa sản phẩm");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Quản lý Sản phẩm</h2>
        <Link href="/admin/products/new">
          <Button>+ Thêm sản phẩm mới</Button>
        </Link>
      </div>

      {loading ? (
        <div className="py-10 text-center text-muted-foreground">Đang tải...</div>
      ) : products.length === 0 ? (
        <div className="py-10 text-center text-muted-foreground">Chưa có sản phẩm nào.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="py-3 px-4 font-medium text-muted-foreground">Sản phẩm</th>
                <th className="py-3 px-4 font-medium text-muted-foreground">Danh mục</th>
                <th className="py-3 px-4 font-medium text-muted-foreground">Giá bán</th>
                <th className="py-3 px-4 font-medium text-muted-foreground">Tồn kho</th>
                <th className="py-3 px-4 font-medium text-muted-foreground">Trạng thái</th>
                <th className="py-3 px-4 font-medium text-muted-foreground text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map((product) => (
                <tr key={product._id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-4 px-4 flex items-center gap-4">
                    <div className="relative w-12 h-16 bg-muted rounded overflow-hidden">
                      {getProductImageUrl(product) && (
                        <Image src={getProductImageUrl(product)} alt={product.title} fill className="object-cover" unoptimized />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground line-clamp-2 max-w-[250px]">{product.title}</p>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-muted-foreground">
                    {product.categoryId?.name || "N/A"}
                  </td>
                  <td className="py-4 px-4 font-bold text-primary">{formatPrice(product.sellingPrice)}</td>
                  <td className="py-4 px-4 text-muted-foreground">{product.totalStock}</td>
                  <td className="py-4 px-4">
                    <select
                      value={product.status}
                      onChange={async (e) => {
                        try {
                          await api.patch(`/products/${product._id}/status`, { status: e.target.value });
                          toast.success("Cập nhật trạng thái thành công");
                          fetchProducts();
                        } catch (error) {
                          toast.error("Lỗi khi cập nhật trạng thái");
                        }
                      }}
                      className={`px-2 py-1 rounded text-xs font-medium border-0 cursor-pointer ${product.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}
                    >
                      <option value="active">Hiện</option>
                      <option value="hidden">Ẩn</option>
                    </select>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex justify-end gap-3">
                      <Link href={`/admin/products/${product._id}/edit`} className="text-primary hover:underline text-sm font-medium">Sửa</Link>
                      <button onClick={() => handleDelete(product._id)} className="text-red-500 hover:underline text-sm font-medium">Xóa</button>
                    </div>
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
