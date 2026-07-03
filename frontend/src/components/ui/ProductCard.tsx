import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { ProductVariant } from "@/types";
import { ColorSwatch } from "./ColorSwatch";

interface ProductCardProps {
  id: string;
  title: string;
  brand?: string;
  price: number;
  originalPrice?: number;
  totalStock?: number;
  variants?: ProductVariant[];
  imageUrl: string;
  isNewArrival?: boolean;
  isFeatured?: boolean;
}

export function ProductCard({
  id,
  title,
  brand,
  price,
  originalPrice,
  totalStock = 0,
  variants = [],
  imageUrl,
  isNewArrival,
  isFeatured,
}: ProductCardProps) {
  const discount = originalPrice && originalPrice > price
    ? Math.round((1 - price / originalPrice) * 100)
    : 0;
  const isOutOfStock = totalStock <= 0;

  // Calculate distinct colors and sizes
  const uniqueColors = Array.from(new Map(variants.filter(v => v.color).map(v => [v.color, v.colorCode])).entries());
  const sizes = Array.from(new Set(variants.map(v => v.size).filter(Boolean)));

  return (
    <Link href={`/products/${id}`} className="group relative bg-white rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      {/* Image Area */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted">
        <div className="absolute inset-0 bg-primary/5 flex items-center justify-center text-muted-foreground/50">
           {imageUrl ? (
             <Image
               src={imageUrl}
               alt={title}
               fill
               sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
               className="object-cover group-hover:scale-105 transition-transform duration-500"
               unoptimized
             />
           ) : (
             <span className="text-4xl">👗</span>
           )}
        </div>
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discount > 0 && (
            <Badge variant="destructive" className="font-bold">
              -{discount}%
            </Badge>
          )}
          {isNewArrival && (
            <Badge className="bg-primary text-white font-medium border-none">
              Mới
            </Badge>
          )}
          {isFeatured && (
            <Badge variant="outline" className="bg-white/80 backdrop-blur-sm font-medium">
              Hot
            </Badge>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="p-4 flex flex-col flex-1">
        {brand && <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">{brand}</p>}
        <h3 className="font-semibold text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors" title={title}>
          {title}
        </h3>
        
        <div className="flex flex-wrap gap-1 mb-2 items-center">
           {uniqueColors.length > 0 && (
             <div className="flex gap-1 mr-2">
               {uniqueColors.slice(0, 4).map(([color, code]) => (
                 <ColorSwatch key={color} color={color} colorCode={code} size="sm" />
               ))}
               {uniqueColors.length > 4 && (
                 <span className="text-[10px] text-muted-foreground flex items-center">+{uniqueColors.length - 4}</span>
               )}
             </div>
           )}
           {sizes.length > 0 && (
             <span className="text-[10px] text-muted-foreground border border-border px-1.5 py-0.5 rounded-sm">
               {sizes.length} sizes
             </span>
           )}
        </div>

        <div className={`mb-3 text-xs font-medium ${isOutOfStock ? "text-red-500" : "text-green-600"}`}>
          {isOutOfStock ? "Hết hàng" : `Còn ${totalStock} sản phẩm`}
        </div>
        
        <div className="mt-auto">
          <div className="flex items-end gap-2 mb-2">
            <span className="text-lg font-bold text-primary">{formatPrice(price)}</span>
            {originalPrice && originalPrice > price && (
              <span className="text-sm text-muted-foreground line-through mb-0.5">
                {formatPrice(originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
