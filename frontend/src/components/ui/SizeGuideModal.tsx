import React from 'react';
import { SizeGuide } from '@/types';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  sizeGuide?: SizeGuide;
}

export function SizeGuideModal({ isOpen, onClose, sizeGuide }: SizeGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-slide-up">
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="text-xl font-bold text-foreground">Hướng dẫn chọn size</h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-muted hover:bg-muted-foreground/20 transition-colors"
          >
            ✕
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[70vh]">
          {!sizeGuide ? (
             <div className="text-center py-8 text-muted-foreground">
               Chưa có thông tin bảng size cho sản phẩm này.
             </div>
          ) : (
             <div className="space-y-8">
               {sizeGuide.imageUrl && (
                 <div className="w-full relative aspect-[2/1] rounded-lg overflow-hidden border border-border">
                   <img src={sizeGuide.imageUrl} alt="Size chart" className="w-full h-full object-contain" />
                 </div>
               )}
               
               {sizeGuide.measurements && sizeGuide.measurements.length > 0 && (
                 <div className="overflow-x-auto">
                   <table className="w-full text-sm text-left">
                     <thead className="bg-muted text-foreground uppercase">
                       <tr>
                         <th className="px-4 py-3 font-semibold rounded-tl-lg">Size</th>
                         {sizeGuide.measurements[0].height && <th className="px-4 py-3 font-semibold">Chiều cao (cm)</th>}
                         {sizeGuide.measurements[0].weight && <th className="px-4 py-3 font-semibold">Cân nặng (kg)</th>}
                         {sizeGuide.measurements[0].chest && <th className="px-4 py-3 font-semibold">Vòng ngực (cm)</th>}
                         {sizeGuide.measurements[0].waist && <th className="px-4 py-3 font-semibold">Vòng eo (cm)</th>}
                         {sizeGuide.measurements[0].hips && <th className="px-4 py-3 font-semibold">Vòng mông (cm)</th>}
                         {sizeGuide.measurements[0].length && <th className="px-4 py-3 font-semibold rounded-tr-lg">Chiều dài (cm)</th>}
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-border">
                       {sizeGuide.measurements.map((m) => (
                         <tr key={m.size} className="hover:bg-muted/50 transition-colors">
                           <td className="px-4 py-3 font-medium">{m.size}</td>
                           {m.height && <td className="px-4 py-3 text-muted-foreground">{m.height}</td>}
                           {m.weight && <td className="px-4 py-3 text-muted-foreground">{m.weight}</td>}
                           {m.chest && <td className="px-4 py-3 text-muted-foreground">{m.chest}</td>}
                           {m.waist && <td className="px-4 py-3 text-muted-foreground">{m.waist}</td>}
                           {m.hips && <td className="px-4 py-3 text-muted-foreground">{m.hips}</td>}
                           {m.length && <td className="px-4 py-3 text-muted-foreground">{m.length}</td>}
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 </div>
               )}
             </div>
          )}
        </div>
        
        <div className="p-4 border-t border-border bg-muted/30 text-center text-sm text-muted-foreground">
          Lưu ý: Số đo này chỉ mang tính chất tham khảo. Vui lòng linh hoạt theo vóc dáng của bạn.
        </div>
      </div>
    </div>
  );
}
