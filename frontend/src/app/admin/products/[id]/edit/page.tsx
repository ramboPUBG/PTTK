"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/services/api";
import { Button } from "@/components/ui/Button";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

interface VariantInput {
  size: string;
  color: string;
  colorCode: string;
  stock: number;
}

export default function AdminEditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<{_id: string, name: string}[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categoryId: "",
    sellingPrice: 0,
    gender: "unisex",
    isNewArrival: false,
    isFeatured: false,
  });

  const [images, setImages] = useState([{ url: "", isMain: true }]);
  const [variants, setVariants] = useState<VariantInput[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories'),
          api.get(`/products/${id}`)
        ]);
        
        setCategories((catRes as any).data || []);
        
        const product = (prodRes as any).data;
        if (product) {
          setFormData({
            title: product.title || "",
            description: product.description || "",
            categoryId: typeof product.categoryId === 'string' ? product.categoryId : (product.categoryId?._id || ""),
            sellingPrice: product.sellingPrice || 0,
            gender: product.gender || "unisex",
            isNewArrival: !!product.isNewArrival,
            isFeatured: !!product.isFeatured,
          });
          
          if (product.images && product.images.length > 0) {
            setImages(product.images.map((img: any) => ({
              url: typeof img === 'string' ? img : img.url,
              isMain: img.isMain || false
            })));
          }
          
          if (product.variants) {
            setVariants(product.variants.map((v: any) => ({
              size: v.size || "",
              color: v.color || "",
              colorCode: v.colorCode || "",
              stock: v.stock || 0
            })));
          }
        }
      } catch (e) {
        toast.error("Không thể tải thông tin sản phẩm");
      } finally {
        setFetching(false);
      }
    };
    if (id) fetchData();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value
    }));
  };

  const addImage = () => setImages([...images, { url: "", isMain: false }]);
  const removeImage = (index: number) => setImages(images.filter((_, i) => i !== index));
  const updateImage = (index: number, url: string) => {
    const newImages = [...images];
    newImages[index].url = url;
    setImages(newImages);
  };

  const addVariant = () => setVariants([...variants, { size: "", color: "", colorCode: "", stock: 0 }]);
  const removeVariant = (index: number) => setVariants(variants.filter((_, i) => i !== index));
  const updateVariant = (index: number, field: keyof VariantInput, value: string | number) => {
    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
    setVariants(newVariants);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.categoryId || formData.sellingPrice <= 0) {
      toast.error("Vui lòng nhập đầy đủ thông tin bắt buộc");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        ...formData,
        images: images.filter(img => img.url.trim() !== ""),
        variants,
      };
      await api.patch(`/products/${id}`, payload);
      toast.success("Cập nhật sản phẩm thành công");
      router.push("/admin/products");
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || "Lỗi khi cập nhật sản phẩm";
      toast.error(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-10 text-center">Đang tải...</div>;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
        <h2 className="text-xl font-bold">Sửa sản phẩm</h2>
        <Button variant="outline" onClick={() => router.back()}>Hủy</Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Thông tin cơ bản */}
        <section>
          <h3 className="font-semibold text-lg mb-4">Thông tin cơ bản</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Tên sản phẩm *</label>
              <input type="text" name="title" value={formData.title} onChange={handleChange} className="w-full h-10 px-3 border rounded-md" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Mô tả chi tiết</label>
              <textarea name="description" value={formData.description} onChange={handleChange} className="w-full p-3 border rounded-md min-h-[120px]" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Danh mục *</label>
              <select name="categoryId" value={formData.categoryId} onChange={handleChange} className="w-full h-10 px-3 border rounded-md" required>
                <option value="">Chọn danh mục</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Giá bán (Selling Price) *</label>
              <input type="number" name="sellingPrice" value={formData.sellingPrice} onChange={handleChange} className="w-full h-10 px-3 border rounded-md" required min={0} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Giới tính</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="w-full h-10 px-3 border rounded-md">
                <option value="unisex">Unisex</option>
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="kids">Kids</option>
              </select>
            </div>
          </div>
          
          <div className="flex gap-6 mt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" name="isNewArrival" checked={formData.isNewArrival} onChange={handleChange} className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Hàng mới về (New Arrival)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Sản phẩm nổi bật (Featured)</span>
            </label>
          </div>
        </section>

        {/* Hình ảnh */}
        <section className="border-t border-border pt-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-lg">Hình ảnh</h3>
            <Button type="button" variant="outline" size="sm" onClick={addImage}><Plus size={16} className="mr-1"/> Thêm ảnh</Button>
          </div>
          <div className="space-y-3">
            {images.map((img, index) => (
              <div key={index} className="flex gap-3 items-center">
                <input 
                  type="text" 
                  value={img.url} 
                  onChange={(e) => updateImage(index, e.target.value)} 
                  placeholder="URL hình ảnh (https://...)" 
                  className="flex-1 h-10 px-3 border rounded-md" 
                />
                <span className="text-sm text-muted-foreground w-20">{img.isMain ? 'Ảnh chính' : 'Ảnh phụ'}</span>
                {images.length > 1 && (
                  <button type="button" onClick={() => removeImage(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-md">
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Phân loại (Variants) */}
        <section className="border-t border-border pt-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-lg">Phân loại (Size / Màu)</h3>
            <Button type="button" variant="outline" size="sm" onClick={addVariant}><Plus size={16} className="mr-1"/> Thêm phân loại</Button>
          </div>
          
          {variants.length === 0 ? (
            <div className="p-4 bg-muted rounded-md text-center text-sm text-muted-foreground">
              Sản phẩm chưa có phân loại nào.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-[1fr_1fr_1fr_100px_40px] gap-2 text-sm font-medium text-muted-foreground mb-2 px-1">
                <div>Kích cỡ (Size)</div>
                <div>Màu sắc</div>
                <div>Mã màu (Hex)</div>
                <div>Số lượng</div>
                <div></div>
              </div>
              {variants.map((v, index) => (
                <div key={index} className="grid grid-cols-[1fr_1fr_1fr_100px_40px] gap-2 items-center">
                  <input type="text" value={v.size} onChange={(e) => updateVariant(index, 'size', e.target.value)} placeholder="VD: S, M, L" className="h-10 px-3 border rounded-md w-full" />
                  <input type="text" value={v.color} onChange={(e) => updateVariant(index, 'color', e.target.value)} placeholder="VD: Đen, Trắng" className="h-10 px-3 border rounded-md w-full" />
                  <div className="flex items-center gap-2">
                    <input type="text" value={v.colorCode} onChange={(e) => updateVariant(index, 'colorCode', e.target.value)} placeholder="#000000" className="h-10 px-3 border rounded-md flex-1" />
                    {v.colorCode && <div className="w-8 h-8 rounded-full border border-border" style={{ backgroundColor: v.colorCode }}></div>}
                  </div>
                  <input type="number" value={v.stock} onChange={(e) => updateVariant(index, 'stock', Number(e.target.value))} min={0} className="h-10 px-3 border rounded-md w-full" />
                  <button type="button" onClick={() => removeVariant(index)} className="p-2 text-red-500 flex justify-center hover:bg-red-50 rounded-md">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="pt-6 border-t border-border flex justify-end">
          <Button type="submit" size="lg" disabled={loading}>
            {loading ? "Đang lưu..." : "Thêm sản phẩm"}
          </Button>
        </div>
      </form>
    </div>
  );
}
