export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  banner?: string;
  gender?: string;
  parentCategory?: string | Category;
  count?: number;
}

export interface ProductImage {
  url: string;
  publicId?: string;
  isMain?: boolean;
}

export interface ProductVariant {
  size: string;
  color: string;
  colorCode?: string;
  stock: number;
  sku?: string;
  isActive?: boolean;
}

export interface Product {
  _id: string;
  title: string;
  slug: string;
  categoryId: Category;
  brand?: string;
  brandId?: Brand | string;
  gender?: string;
  material?: string;
  style?: string;
  season?: string[];
  description?: string;
  images: Array<string | ProductImage>;
  originalPrice?: number;
  sellingPrice: number;
  variants: ProductVariant[];
  totalStock: number;
  sold: number;
  tags?: string[];
  status: 'active' | 'inactive';
  isActive: boolean;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  freeShipping?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  country?: string;
  isActive: boolean;
}

export interface Banner {
  _id: string;
  title: string;
  imageUrl: string;
  mobileImageUrl?: string;
  link?: string;
  position: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
}

export interface SizeMeasurement {
  size: string;
  chest?: string;
  waist?: string;
  hips?: string;
  length?: string;
  weight?: string;
  height?: string;
}

export interface SizeGuide {
  _id: string;
  categoryId: string | Category;
  chartType: 'top' | 'bottom' | 'shoes' | 'dress';
  measurements: SizeMeasurement[];
  imageUrl?: string;
  isActive: boolean;
}

export function getProductImageUrl(product: Pick<Product, 'images'>, fallback = '') {
  const image = product.images?.[0];
  if (!image) return fallback;
  return typeof image === 'string' ? image : image.url || fallback;
}

export interface PaginatedProducts {
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
