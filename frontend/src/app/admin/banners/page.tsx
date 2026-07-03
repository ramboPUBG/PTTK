"use client";

import { useFetch } from "@/hooks/useFetch";
import { Banner, ApiResponse } from "@/types";

export default function AdminBannersPage() {
  const { data: bannersResult, isLoading } = useFetch<ApiResponse<Banner[]>>('/banners');
  const banners = bannersResult?.data || [];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-border p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-foreground">Quản lý Banners</h2>
        <button className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary/90">
          + Thêm Banner
        </button>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-muted-foreground">Đang tải dữ liệu...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted text-foreground border-y border-border">
                <th className="py-3 px-4 font-semibold w-1/4">Hình ảnh</th>
                <th className="py-3 px-4 font-semibold">Tiêu đề</th>
                <th className="py-3 px-4 font-semibold">Vị trí</th>
                <th className="py-3 px-4 font-semibold">Trạng thái</th>
                <th className="py-3 px-4 font-semibold text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {banners.map(banner => (
                <tr key={banner._id} className="hover:bg-muted/30">
                  <td className="py-3 px-4">
                    <img src={banner.imageUrl} alt={banner.title} className="h-16 rounded object-cover" />
                  </td>
                  <td className="py-3 px-4 font-medium">{banner.title}</td>
                  <td className="py-3 px-4 text-muted-foreground">{banner.position}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${banner.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {banner.isActive ? 'Hoạt động' : 'Đã ẩn'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button className="text-primary hover:underline text-sm mr-3">Sửa</button>
                    <button className="text-red-500 hover:underline text-sm">Xóa</button>
                  </td>
                </tr>
              ))}
              {banners.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">Chưa có banner nào</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
