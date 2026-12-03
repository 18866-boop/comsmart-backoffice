import React from 'react';
import { X, ShieldCheck, Edit3, ShoppingCart } from 'lucide-react';
import { Product } from '../types';
import { formatTHB } from '../utils/format';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onSell: (product: Product) => void;
  onEdit?: (product: Product) => void;
  onOpenWarrantyCheck: (sn: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onSell,
  onEdit,
  onOpenWarrantyCheck,
}) => {
  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-neutral-900 border border-neutral-700 rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col animate-modal-in"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-800 bg-black/60 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono-num px-2.5 py-0.5 rounded bg-red-600/20 text-red-300 border border-red-500/40">
                {product.sku}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                {product.category}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                {product.condition}
              </span>
            </div>
            <h3 className="text-xl font-bold text-white mt-2">{product.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Detail Body */}
        <div className="p-6 space-y-4 overflow-y-auto">
          {/* Price & Stock Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-black/70 border border-neutral-800">
              <div className="text-xs text-neutral-400">ต้นทุน / ชิ้น</div>
              <div className="text-2xl font-bold font-mono-num text-amber-400 mt-1">
                {formatTHB(product.costPrice)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-black/70 border border-neutral-800">
              <div className="text-xs text-neutral-400">ราคาแนะนำขาย</div>
              <div className="text-2xl font-bold font-mono-num text-emerald-400 mt-1">
                {formatTHB(product.suggestedPrice)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-black/70 border border-neutral-800">
              <div className="text-xs text-neutral-400">คงเหลือในสต็อก</div>
              <div className="text-2xl font-bold font-mono-num text-white mt-1">
                {product.stock} <span className="text-sm font-normal text-neutral-400">ชิ้น</span>
              </div>
            </div>
          </div>

          {/* Specs & Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
              <div className="text-xs text-neutral-400">ยี่ห้อ (Brand)</div>
              <div className="text-white font-medium mt-0.5">{product.brand || '-'}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
              <div className="text-xs text-neutral-400">ประกัน (Warranty)</div>
              <div className="text-white font-medium mt-0.5">{product.warranty || '-'}</div>
            </div>
            <div className="sm:col-span-2 p-3.5 rounded-xl bg-black/50 border border-neutral-800 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs text-neutral-400">Serial Number (SN)</div>
                <div className="text-white font-mono-num font-medium mt-0.5">
                  {product.serialNumber || 'ไม่ได้ระบุ'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const sn = product.serialNumber || product.sku;
                  onClose();
                  onOpenWarrantyCheck(sn);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-200 text-xs font-semibold shrink-0 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-red-400" />
                เช็คประกัน
              </button>
            </div>
            <div className="sm:col-span-2 p-3.5 rounded-xl bg-black/50 border border-neutral-800">
              <div className="text-xs text-neutral-400">รายละเอียด / สเปค</div>
              <div className="text-white mt-0.5">{product.specs || '-'}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
              <div className="text-xs text-amber-400">เก็บไว้ที่ไหน</div>
              <div className="text-white mt-0.5">{product.storageLocation || '-'}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
              <div className="text-xs text-emerald-400">สายชาร์จ / อุปกรณ์เสริม</div>
              <div className="text-white mt-0.5">{product.accessories || '-'}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
              <div className="text-xs text-red-400">รหัสเข้าเครื่อง / Code</div>
              <div className="text-white font-mono-num mt-0.5">{product.deviceCode || '-'}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
              <div className="text-xs text-neutral-400">หมายเหตุเพิ่มเติม</div>
              <div className="text-white mt-0.5">{product.note || '-'}</div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-neutral-800 bg-black/60 flex flex-wrap items-center justify-between gap-2">
          <div>
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(product);
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-sm font-medium cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                แก้ไขข้อมูล
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-sm cursor-pointer"
            >
              ปิด
            </button>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => {
                onClose();
                onSell(product);
              }}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-sm font-bold cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              ขายสินค้านี้
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
