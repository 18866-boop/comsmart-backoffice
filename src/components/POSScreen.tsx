import React, { useState } from 'react';
import {
  Search,
  Trash2,
  Plus,
  Minus,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  Receipt,
  CreditCard,
  Banknote,
  QrCode,
  Sparkles,
  User,
  Phone,
  PackageOpen,
} from 'lucide-react';
import { CartItem, PaymentMethod, Product, SaleRecord } from '../types';
import { formatDateTime, formatTHB } from '../utils/format';

interface POSScreenProps {
  products: Product[];
  cart: CartItem[];
  onAddToCart: (product: Product) => void;
  onUpdateCartPrice: (productId: string, price: number) => void;
  onUpdateCartQty: (productId: string, qty: number) => void;
  onRemoveFromCart: (productId: string) => void;
  onClearCart: () => void;
  onCompleteSale: (saleData: {
    customerName: string;
    customerPhone: string;
    paymentMethod: PaymentMethod;
    discount: number;
    note: string;
  }) => SaleRecord;
  onOpenSpotlight: () => void;
}

export const POSScreen: React.FC<POSScreenProps> = ({
  products,
  cart,
  onAddToCart,
  onUpdateCartPrice,
  onUpdateCartQty,
  onRemoveFromCart,
  onClearCart,
  onCompleteSale,
  onOpenSpotlight,
}) => {
  const [hideCost, setHideCost] = useState(false);
  const [customerName, setCustomerName] = useState('ลูกค้าหน้าร้าน');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('โอนเงิน / QR');
  const [discount, setDiscount] = useState<number>(0);
  const [note, setNote] = useState('');
  const [lastReceipt, setLastReceipt] = useState<SaleRecord | null>(null);
  const [quickCat, setQuickCat] = useState<string>('ทั้งหมด');

  const totalCost = cart.reduce((sum, item) => sum + item.product.costPrice * item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.sellingPrice * item.qty, 0);
  const netRevenue = Math.max(0, subtotal - discount);
  const netProfit = netRevenue - totalCost;
  const marginPct = netRevenue > 0 ? ((netProfit / netRevenue) * 100).toFixed(1) : '0.0';

  const categories = ['ทั้งหมด', 'GPU', 'CPU', 'RAM', 'Storage', 'Laptop', 'Monitor'];
  const quickProducts = products
    .filter((p) => p.stock > 0 && (quickCat === 'ทั้งหมด' || p.category === quickCat))
    .slice(0, 6);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const record = onCompleteSale({
      customerName: customerName.trim() || 'ลูกค้าหน้าร้าน',
      customerPhone: customerPhone.trim(),
      paymentMethod,
      discount,
      note: note.trim(),
    });
    setLastReceipt(record);
    setCustomerName('ลูกค้าหน้าร้าน');
    setCustomerPhone('');
    setDiscount(0);
    setNote('');
  };

  return (
    <div className="space-y-4">
      {/* Top Quick Search & Quick Add Strip */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onOpenSpotlight}
            className="flex-1 min-w-[260px] flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 hover:border-indigo-500/70 text-left transition-all group"
          >
            <div className="flex items-center gap-2.5 text-slate-400 group-hover:text-slate-200">
              <Search className="w-4 h-4 text-indigo-400" />
              <span className="text-sm">
                พิมพ์ตัวอักษรใดก็ได้บนคีย์บอร์ด หรือกดที่นี่เพื่อค้นหาสินค้าเพิ่มลงบิล...
              </span>
            </div>
            <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono-num text-slate-400 bg-slate-800 border border-slate-700 rounded">
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setHideCost((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                hideCost
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {hideCost ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {hideCost ? 'กำลังซ่อนต้นทุน' : 'ซ่อนต้นทุน (โหมดลูกค้า)'}
            </button>
            {cart.length > 0 && (
              <button
                onClick={onClearCart}
                className="px-3 py-2 rounded-xl text-xs font-medium bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 transition-colors"
              >
                ล้างบิล
              </button>
            )}
          </div>
        </div>

        {/* Quick Category Chips + Quick Pick */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setQuickCat(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                quickCat === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2">
          {quickProducts.map((p) => (
            <button
              key={p.id}
              onClick={() => onAddToCart(p)}
              className="flex flex-col justify-between p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/50 text-left transition-all group"
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-mono-num text-indigo-400">{p.category}</span>
                  <span className="text-[10px] text-slate-400">เหลือ {p.stock}</span>
                </div>
                <div className="text-xs font-medium text-slate-200 line-clamp-2 mt-1 group-hover:text-white">
                  {p.name}
                </div>
              </div>
              <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-800/80">
                <span className="text-xs font-mono-num font-semibold text-emerald-400">
                  {formatTHB(p.suggestedPrice)}
                </span>
                <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-400" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Split View: LEFT = ต้นทุน (Cost) | RIGHT = ใส่ราคาตอนขาย (Selling Price) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN: COST & MARGIN ANALYSIS */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold text-amber-400">
                ฝั่งซ้าย • ข้อมูลหลังร้าน
              </span>
              <h2 className="text-base font-semibold text-slate-100">ต้นทุนสินค้า & วิเคราะห์กำไร</h2>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">ต้นทุนรวมบิลนี้</div>
              <div className="text-lg font-bold font-mono-num text-amber-400">
                {hideCost ? '฿ •••••' : formatTHB(totalCost)}
              </div>
            </div>
          </div>

          <div className="p-4 space-y-2.5 min-h-[320px]">
            {cart.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-center">
                <PackageOpen className="w-12 h-12 mb-2 opacity-30" />
                <p className="text-sm font-medium text-slate-400">ยังไม่มีสินค้าในบิล</p>
                <p className="text-xs mt-1">
                  พิมพ์ตัวอักษรใดก็ได้บนคีย์บอร์ด หรือคลิกเลือกสินค้าด้านบนเพื่อเริ่มขาย
                </p>
              </div>
            ) : (
              cart.map(({ product, qty, sellingPrice }) => {
                const itemCostTotal = product.costPrice * qty;
                const itemRevTotal = sellingPrice * qty;
                const itemProfit = itemRevTotal - itemCostTotal;
                const isLoss = itemProfit < 0;

                return (
                  <div
                    key={product.id}
                    className={`p-3.5 rounded-xl border transition-colors ${
                      isLoss
                        ? 'bg-rose-950/20 border-rose-500/40'
                        : 'bg-slate-950/60 border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-100 truncate">
                            {product.name}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
                          <span className="font-mono-num">{product.sku}</span>
                          <span>•</span>
                          <span>{product.warranty}</span>
                          <span>•</span>
                          <span>สต็อกคงเหลือ {product.stock}</span>
                        </div>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono-num shrink-0">
                        x{qty}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-slate-800/80 text-xs">
                      <div>
                        <div className="text-slate-500">ต้นทุน / ชิ้น</div>
                        <div className="font-mono-num font-semibold text-amber-400 mt-0.5">
                          {hideCost ? '฿ ••••' : formatTHB(product.costPrice)}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">ต้นทุนรวม</div>
                        <div className="font-mono-num font-semibold text-slate-200 mt-0.5">
                          {hideCost ? '฿ ••••' : formatTHB(itemCostTotal)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-slate-500">กำไรรายการนี้</div>
                        <div
                          className={`font-mono-num font-bold mt-0.5 flex items-center justify-end gap-1 ${
                            isLoss ? 'text-rose-400' : 'text-emerald-400'
                          }`}
                        >
                          {isLoss && <AlertTriangle className="w-3.5 h-3.5" />}
                          {hideCost
                            ? '฿ ••••'
                            : `${itemProfit >= 0 ? '+' : ''}${formatTHB(itemProfit)}`}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Cost & Profit Summary Footer */}
          <div className="px-5 py-4 border-t border-slate-800 bg-slate-950/70 grid grid-cols-3 gap-3">
            <div>
              <div className="text-xs text-slate-400">ต้นทุนรวม</div>
              <div className="text-base font-bold font-mono-num text-amber-400">
                {hideCost ? '฿ ••••' : formatTHB(totalCost)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">กำไรสุทธิ (หักส่วนลด)</div>
              <div
                className={`text-base font-bold font-mono-num ${
                  netProfit < 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {hideCost
                  ? '฿ ••••'
                  : `${netProfit >= 0 ? '+' : ''}${formatTHB(netProfit)}`}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Margin</div>
              <div
                className={`text-base font-bold font-mono-num ${
                  netProfit < 0 ? 'text-rose-400' : 'text-indigo-400'
                }`}
              >
                {hideCost ? '••%' : `${marginPct}%`}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: SELLING PRICE INPUT & CHECKOUT */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-indigo-500/30 rounded-2xl overflow-hidden flex flex-col shadow-lg shadow-indigo-950/20">
          <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold text-emerald-400">
                ฝั่งขวา • หน้าร้าน / ใส่ราคาขาย
              </span>
              <h2 className="text-base font-semibold text-slate-100">กำหนดราคาขาย & ปิดบิล</h2>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">ยอดสุทธิที่ลูกค้าจ่าย</div>
              <div className="text-xl font-bold font-mono-num text-emerald-400">
                {formatTHB(netRevenue)}
              </div>
            </div>
          </div>

          <div className="p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="h-44 flex flex-col items-center justify-center text-slate-500 text-center border border-dashed border-slate-800 rounded-xl">
                <Sparkles className="w-8 h-8 mb-2 opacity-30" />
                <p className="text-xs text-slate-400">เลือกสินค้าเพื่อกรอกราคาขายจริงที่นี่</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                {cart.map(({ product, qty, sellingPrice }) => {
                  const isBelowCost = sellingPrice < product.costPrice;
                  return (
                    <div
                      key={product.id}
                      className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-100 truncate">
                            {product.name}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            ราคาป้ายแนะนำ: {formatTHB(product.suggestedPrice)}
                          </div>
                        </div>
                        <button
                          onClick={() => onRemoveFromCart(product.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="ลบรายการ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        {/* Quantity */}
                        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-lg p-1">
                          <button
                            onClick={() => onUpdateCartQty(product.id, qty - 1)}
                            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-300 hover:bg-slate-800"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-mono-num font-semibold">
                            {qty}
                          </span>
                          <button
                            onClick={() => onUpdateCartQty(product.id, qty + 1)}
                            disabled={qty >= product.stock}
                            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-300 hover:bg-slate-800 disabled:opacity-30"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Selling Price Input */}
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-slate-400">ราคาขาย/ชิ้น:</label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                              ฿
                            </span>
                            <input
                              type="number"
                              min={0}
                              value={sellingPrice}
                              onChange={(e) =>
                                onUpdateCartPrice(product.id, Math.max(0, Number(e.target.value)))
                              }
                              className={`w-36 pl-7 pr-3 py-1.5 rounded-lg bg-slate-900 border font-mono-num text-right text-sm font-semibold focus:outline-none focus:ring-2 ${
                                isBelowCost
                                  ? 'border-rose-500 text-rose-300 focus:ring-rose-500/40'
                                  : 'border-emerald-500/50 text-emerald-300 focus:ring-emerald-500/40'
                              }`}
                            />
                          </div>
                        </div>
                      </div>

                      {isBelowCost && !hideCost && (
                        <div className="flex items-center gap-1.5 text-[11px] text-rose-400">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>ราคาขายต่ำกว่าต้นทุน ({formatTHB(product.costPrice)})</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Customer & Payment Details */}
            <div className="pt-2 border-t border-slate-800 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="ชื่อลูกค้า"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="เบอร์โทร (ถ้ามี)"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">ส่วนลดท้ายบิล (บาท)</label>
                  <input
                    type="number"
                    min={0}
                    value={discount}
                    onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono-num text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">หมายเหตุ</label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="เช่น แถมสาย HDMI / ประกันร้าน"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">ช่องทางชำระเงิน</label>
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
                      className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-medium border transition-all ${
                        paymentMethod === id
                          ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {id}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-950/40 cursor-pointer disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4" />
                บันทึกการขาย & ตัดสต็อก ({formatTHB(netRevenue)})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      {lastReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          onClick={() => setLastReceipt(null)}
        >
          <div
            className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-emerald-400">
                <Receipt className="w-6 h-6" />
                <div>
                  <h3 className="font-bold text-slate-100">บันทึกการขายสำเร็จ</h3>
                  <p className="text-xs font-mono-num text-slate-400">{lastReceipt.invoiceNo}</p>
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {lastReceipt.paymentMethod}
              </span>
            </div>

            <div className="text-xs text-slate-400 space-y-1 border-y border-slate-800 py-3">
              <div>วันที่: {formatDateTime(lastReceipt.date)}</div>
              <div>
                ลูกค้า: {lastReceipt.customerName}{' '}
                {lastReceipt.customerPhone && `(${lastReceipt.customerPhone})`}
              </div>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {lastReceipt.items.map((it, idx) => (
                <div key={idx} className="flex justify-between text-xs">
                  <span className="text-slate-200 truncate pr-2">
                    {it.name} x{it.qty}
                  </span>
                  <span className="font-mono-num text-slate-100 shrink-0">
                    {formatTHB(it.sellingPrice * it.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-800 pt-3 space-y-1.5 text-sm">
              {lastReceipt.discount > 0 && (
                <div className="flex justify-between text-xs text-slate-400">
                  <span>ส่วนลด</span>
                  <span className="font-mono-num">-{formatTHB(lastReceipt.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base text-emerald-400">
                <span>ยอดขายสุทธิ</span>
                <span className="font-mono-num">{formatTHB(lastReceipt.totalRevenue)}</span>
              </div>
              <div className="flex justify-between text-xs text-indigo-300">
                <span>กำไรหลังหักต้นทุน ({formatTHB(lastReceipt.totalCost)})</span>
                <span className="font-mono-num font-semibold">
                  +{formatTHB(lastReceipt.totalProfit)}
                </span>
              </div>
            </div>

            <button
              onClick={() => setLastReceipt(null)}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
            >
              ปิดหน้าต่าง / ขายรายการถัดไป
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
