"use client";

import { useFetch } from "@/hooks/useFetch";
import { SizeGuide, ApiResponse } from "@/types";

export default function AdminSizeGuidesPage() {
  const { data: sizeGuidesResult, isLoading } = useFetch<ApiResponse<SizeGuide[]>>('/size-guides');
  const sizeGuides = sizeGuidesResult?.data || [];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-border p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-foreground">Quản lý Bảng Size</h2>
        <button className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary/90">
          + Thêm Bảng Size
        </button>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-muted-foreground">Đang tải dữ liệu...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted text-foreground border-y border-border">
                <th className="py-3 px-4 font-semibold">Loại biểu đồ</th>
                <th className="py-3 px-4 font-semibold">Danh mục áp dụng</th>
                <th className="py-3 px-4 font-semibold">Số size</th>
                <th className="py-3 px-4 font-semibold">Trạng thái</th>
                <th className="py-3 px-4 font-semibold text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sizeGuides.map(guide => {
                const categoryName = typeof guide.categoryId === 'string' ? guide.categoryId : guide.categoryId?.name;
                return (
                  <tr key={guide._id} className="hover:bg-muted/30">
                    <td className="py-3 px-4 font-medium uppercase">{guide.chartType}</td>
                    <td className="py-3 px-4 text-muted-foreground">{categoryName}</td>
                    <td className="py-3 px-4">{guide.measurements.length}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${guide.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                        {guide.isActive ? 'Hoạt động' : 'Đã ẩn'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button className="text-primary hover:underline text-sm mr-3">Sửa</button>
                      <button className="text-red-500 hover:underline text-sm">Xóa</button>
                    </td>
                  </tr>
                );
              })}
              {sizeGuides.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">Chưa có bảng size nào</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
