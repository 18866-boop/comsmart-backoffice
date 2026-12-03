import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Banknote,
  QrCode,
  CreditCard,
  Plus,
  Minus,
} from 'lucide-react';
import { PaymentMethod, Product } from '../types';
import { formatTHB } from '../utils/format';

interface QuickSellModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirmQuickSale: (params: {
    product: Product;
    qty: number;
    sellingPrice: number;
    paymentMethod: PaymentMethod;
    customerName: string;
  }) => void;
}

export const QuickSellModal: React.FC<QuickSellModalProps> = ({
  product,
  onClose,
  onConfirmQuickSale,
}) => {
  const [qty, setQty] = useState(1);
  const [sellingPriceInput, setSellingPriceInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('โอนเงิน / QR');
  const [customerName, setCustomerName] = useState('ลูกค้าหน้าร้าน');
  const priceInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (product) {
      setQty(1);
      setSellingPriceInput('');
      setPaymentMethod('โอนเงิน / QR');
      setCustomerName('ลูกค้าหน้าร้าน');
      const timer = window.setTimeout(() => {
        priceInputRef.current?.focus();
      }, 30);
      return () => window.clearTimeout(timer);
    }
  }, [product]);

  if (!product) return null;

  const sellingPrice = sellingPriceInput === '' ? 0 : Math.max(0, Number(sellingPriceInput));
  const hasPrice = sellingPriceInput !== '';
  const totalCost = product.costPrice * qty;
  const totalSell = sellingPrice * qty;
  const profit = totalSell - totalCost;
  const isLoss = hasPrice && profit < 0;
  const marginPct = totalSell > 0 ? ((profit / totalSell) * 100).toFixed(1) : '0.0';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (product.stock <= 0 || qty <= 0 || !hasPrice) return;
    onConfirmQuickSale({
      product,
      qty,
      sellingPrice,
      paymentMethod,
      customerName: customerName.trim() || 'ลูกค้าหน้าร้าน',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-neutral-900 border border-neutral-700 rounded-2xl overflow-hidden shadow-2xl animate-modal-in"
      >
        {/* Top Product Header */}
        <div className="px-6 py-4 border-b border-neutral-800 bg-black/60 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono-num px-2 py-0.5 rounded bg-red-500/15 text-red-300 border border-red-500/30">
                {product.sku}
              </span>
              <span className="text-xs text-neutral-400">
                คงเหลือในร้าน <strong className="text-emerald-400">{product.stock}</strong> ชิ้น
              </span>
            </div>
            <h2 className="text-lg font-bold text-white mt-1">{product.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Split Body: LEFT = ต้นทุน | RIGHT = ใส่ราคาขาย */}
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-800">
          {/* LEFT: COST */}
          <div className="p-6 bg-neutral-900/60 flex flex-col justify-between space-y-5">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-md">
                ฝั่งซ้าย • ต้นทุน
              </span>

              <div className="mt-5 space-y-3">
                <div className="p-4 rounded-xl bg-black/80 border border-neutral-800">
                  <div className="text-xs text-neutral-400">ต้นทุน / ชิ้น</div>
                  <div className="text-3xl font-bold font-mono-num text-amber-400 mt-1">
                    {formatTHB(product.costPrice)}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-black/80 border border-neutral-800">
                  <div className="text-xs text-neutral-400">ราคาตั้งขายของร้าน</div>
                  <div className="text-2xl font-bold font-mono-num text-white mt-1">
                    {formatTHB(product.suggestedPrice)}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-black/60 border border-neutral-800">
                    <div className="text-xs text-neutral-400">ต้นทุนรวม ({qty} ชิ้น)</div>
                    <div className="text-lg font-bold font-mono-num text-white mt-0.5">
                      {formatTHB(totalCost)}
                    </div>
                  </div>
                  <div
                    className={`p-3.5 rounded-xl border ${
                      isLoss
                        ? 'bg-rose-950/30 border-rose-500/40'
                        : 'bg-emerald-950/20 border-emerald-500/30'
                    }`}
                  >
                    <div className="text-xs text-neutral-400">
                      กำไร {hasPrice ? `(${marginPct}%)` : ''}
                    </div>
                    <div
                      className={`text-lg font-bold font-mono-num mt-0.5 ${
                        !hasPrice
                          ? 'text-neutral-500'
                          : isLoss
                          ? 'text-rose-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {!hasPrice
                        ? 'รอใส่ราคาขาย'
                        : `${profit >= 0 ? '+' : ''}${formatTHB(profit)}`}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-xs text-neutral-400 space-y-1 pt-2 border-t border-neutral-800/80">
              <div>ประกัน: {product.warranty}</div>
            </div>
          </div>

          {/* RIGHT: SELL */}
          <div className="p-6 bg-black/40 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-md">
                ฝั่งขวา • ราคาที่ขายไป
              </span>

              {/* Selling Price Input */}
              <div>
                <label className="block text-xs text-neutral-300 mb-1.5 font-medium">
                  ใส่ราคาที่ขายไปจริง / ชิ้น (บาท)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400 text-xl font-bold">
                    ฿
                  </span>
                  <input
                    ref={priceInputRef}
                    type="number"
                    min={0}
                    required
                    value={sellingPriceInput}
                    onChange={(e) => setSellingPriceInput(e.target.value)}
                    placeholder="กรอกราคาขาย..."
                    className={`w-full pl-10 pr-4 py-3 rounded-xl bg-neutral-900 border-2 font-mono-num text-2xl font-bold text-right placeholder:text-neutral-600 placeholder:text-base focus:outline-none ${
                      isLoss
                        ? 'border-rose-500 text-rose-300'
                        : 'border-emerald-500/70 text-emerald-300 focus:border-emerald-400'
                    }`}
                  />
                </div>
                {isLoss && (
                  <p className="flex items-center gap-1.5 text-xs text-rose-400 mt-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    ราคาขายต่ำกว่าต้นทุน!
                  </p>
                )}
              </div>

              {/* Quantity & Customer */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">จำนวนที่ขาย</label>
                  <div className="flex items-center justify-between bg-neutral-900 border border-neutral-700 rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-neutral-800 text-neutral-300"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-mono-num font-bold text-base">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-neutral-800 text-neutral-300"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">ชื่อลูกค้า</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-sm text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">ชำระเงินด้วย</label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'โอนเงิน / QR', icon: QrCode },
                      { id: 'เงินสด', icon: Banknote },
                      { id: 'บัตรเครดิต', icon: CreditCard },
                    ] as const
                  ).map(({ id, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`flex items-center justify-center gap-1 py-2 px-2 rounded-xl text-xs font-medium border transition-colors ${
                        paymentMethod === id
                          ? 'bg-red-600/25 border-red-500 text-red-200'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-100'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {id}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-950/40 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                ยืนยันการขาย ({formatTHB(totalSell)})
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
