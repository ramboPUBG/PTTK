"use client";

import { useState, useEffect } from "react";
import { Plus, Tag, Calendar, Percent, Banknote, Power, PowerOff } from "lucide-react";
import { toast } from "sonner";
import api from "@/services/api";

interface Voucher {
  _id: string;
  code: string;
  description: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderValue: number;
  maxDiscountValue?: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}

export default function SellerVouchersPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    description: "",
    discountType: "fixed",
    discountValue: "",
    minOrderValue: "",
    maxDiscountValue: "",
    startDate: "",
    endDate: "",
    usageLimit: "100",
  });

  const fetchVouchers = async () => {
    try {
      const res = (await api.get("/vouchers/seller")) as any;
      setVouchers(Array.isArray(res) ? res : (res.data || []));
    } catch (error) {
      toast.error("Không thể tải danh sách khuyến mãi");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  const handleCreateVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/vouchers", {
        ...formData,
        discountValue: Number(formData.discountValue),
        minOrderValue: Number(formData.minOrderValue),
        maxDiscountValue: formData.maxDiscountValue ? Number(formData.maxDiscountValue) : undefined,
        usageLimit: Number(formData.usageLimit),
      });
      toast.success("Tạo mã khuyến mãi thành công!");
      setShowModal(false);
      fetchVouchers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Lỗi khi tạo mã khuyến mãi");
    }
  };

  const getStatusBadge = (voucher: Voucher) => {
    const now = new Date();
    const start = new Date(voucher.startDate);
    const end = new Date(voucher.endDate);
    
    if (!voucher.isActive) return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">Đã tắt</span>;
    if (now < start) return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">Sắp tới</span>;
    if (now > end) return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">Hết hạn</span>;
    if (voucher.usageLimit > 0 && voucher.usedCount >= voucher.usageLimit) return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">Hết lượt</span>;
    
    return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Đang diễn ra</span>;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý Khuyến mãi</h1>
          <p className="text-gray-500 mt-1">Tạo và quản lý các mã giảm giá cho shop của bạn</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
        >
          <Plus size={20} />
          Tạo mã mới
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="p-4 font-semibold text-gray-600 text-sm">Mã Khuyến Mãi</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Loại Giảm</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Điều Kiện</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Thời Gian</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Đã Dùng</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Trạng Thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">Đang tải...</td>
                </tr>
              ) : vouchers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <Tag size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500 font-medium">Bạn chưa tạo mã khuyến mãi nào</p>
                    <p className="text-sm text-gray-400 mt-1">Tạo mã giảm giá để thu hút khách hàng mua sách!</p>
                  </td>
                </tr>
              ) : (
                vouchers.map((v) => (
                  <tr key={v._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-gray-900 border-2 border-dashed border-primary/40 bg-primary/5 px-3 py-1 rounded inline-block">
                        {v.code}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">{v.description}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {v.discountType === "percent" ? (
                          <Percent size={16} className="text-orange-500" />
                        ) : (
                          <Banknote size={16} className="text-green-500" />
                        )}
                        <span className="font-medium text-gray-700">
                          {v.discountType === "percent"
                            ? `Giảm ${v.discountValue}%`
                            : `Giảm ${v.discountValue.toLocaleString()}đ`}
                        </span>
                      </div>
                      {v.discountType === "percent" && v.maxDiscountValue && (
                        <div className="text-xs text-gray-500 mt-1">
                          Tối đa {v.maxDiscountValue.toLocaleString()}đ
                        </div>
                      )}
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-gray-700">Đơn tối thiểu {v.minOrderValue.toLocaleString()}đ</span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1 text-xs text-gray-600 mb-1">
                        <Calendar size={14} className="text-gray-400" />
                        Từ: {new Date(v.startDate).toLocaleDateString('vi-VN')}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-600">
                        <Calendar size={14} className="text-gray-400" />
                        Đến: {new Date(v.endDate).toLocaleDateString('vi-VN')}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm font-medium text-gray-900">
                        {v.usedCount} <span className="text-gray-400 font-normal">/ {v.usageLimit}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                        <div 
                          className="bg-primary h-1.5 rounded-full" 
                          style={{ width: `${Math.min(100, (v.usedCount / v.usageLimit) * 100)}%` }}
                        ></div>
                      </div>
                    </td>
                    <td className="p-4">
                      {getStatusBadge(v)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold text-gray-900">Tạo mã khuyến mãi</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                ✕
              </button>
            </div>
            
            <form onSubmit={handleCreateVoucher} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mã giảm giá (Code) *</label>
                  <input
                    required
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                    placeholder="VD: MUAXUAN26"
                    className="w-full p-2.5 rounded-lg border border-gray-300 uppercase focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả *</label>
                  <input
                    required
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="VD: Giảm 20k cho đơn 100k"
                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Loại giảm giá *</label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({...formData, discountType: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
                  >
                    <option value="fixed">Giảm số tiền cố định (đ)</option>
                    <option value="percent">Giảm theo phần trăm (%)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mức giảm *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formData.discountValue}
                    onChange={(e) => setFormData({...formData, discountValue: e.target.value})}
                    placeholder={formData.discountType === 'percent' ? "VD: 10" : "VD: 20000"}
                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Đơn tối thiểu (đ) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formData.minOrderValue}
                    onChange={(e) => setFormData({...formData, minOrderValue: e.target.value})}
                    placeholder="VD: 100000"
                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
                {formData.discountType === 'percent' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Giảm tối đa (đ)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.maxDiscountValue}
                      onChange={(e) => setFormData({...formData, maxDiscountValue: e.target.value})}
                      placeholder="VD: 50000"
                      className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ngày bắt đầu *</label>
                  <input
                    required
                    type="datetime-local"
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ngày kết thúc *</label>
                  <input
                    required
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số lượng mã tối đa *</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={formData.usageLimit}
                  onChange={(e) => setFormData({...formData, usageLimit: e.target.value})}
                  className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg font-medium bg-primary hover:bg-primary/90 text-white transition-colors"
                >
                  Tạo mã giảm giá
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
