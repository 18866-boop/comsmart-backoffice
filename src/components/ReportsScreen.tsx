import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Wallet,
  Landmark,
  Receipt,
  Calendar,
  Download,
  Search,
  Edit3,
  Trash2,
  X,
  Printer,
} from 'lucide-react';
import { PawnTicket, PaymentMethod, SaleItem, SaleRecord } from '../types';
import {
  formatDateTime,
  formatMonthLabel,
  formatTHB,
  getMonthKey,
  matchesKeywords,
} from '../utils/format';

interface ReportsScreenProps {
  sales: SaleRecord[];
  pawnTickets: PawnTicket[];
  onUpdateSale: (sale: SaleRecord) => void;
  onDeleteSale: (id: string) => void;
  onPrintSale: (sale: SaleRecord) => void;
}

export const ReportsScreen: React.FC<ReportsScreenProps> = ({
  sales,
  pawnTickets,
  onUpdateSale,
  onDeleteSale,
  onPrintSale,
}) => {
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    const currentMonth = new Date().toISOString().slice(0, 7);
    set.add(currentMonth);
    sales.forEach((s) => set.add(getMonthKey(s.date)));
    pawnTickets.forEach((t) => {
      if (t.redeemedDate) set.add(getMonthKey(t.redeemedDate));
      set.add(getMonthKey(t.pawnDate));
    });
    return Array.from(set).sort().reverse();
  }, [sales, pawnTickets]);

  const [selectedMonth, setSelectedMonth] = useState<string>(availableMonths[0]);
  const [saleSearch, setSaleSearch] = useState('');
  const [editingSale, setEditingSale] = useState<SaleRecord | null>(null);
  const [editForm, setEditForm] = useState<{
    customerName: string;
    customerPhone: string;
    paymentMethod: PaymentMethod;
    discount: number;
    note: string;
    items: SaleItem[];
  } | null>(null);

  const openEditSale = (sale: SaleRecord) => {
    setEditingSale(sale);
    setEditForm({
      customerName: sale.customerName,
      customerPhone: sale.customerPhone,
      paymentMethod: sale.paymentMethod,
      discount: sale.discount,
      note: sale.note ?? '',
      items: sale.items.map((it) => ({ ...it })),
    });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSale || !editForm) return;

    const totalCost = editForm.items.reduce((s, it) => s + it.costPrice * it.qty, 0);
    const subtotal = editForm.items.reduce((s, it) => s + it.sellingPrice * it.qty, 0);
    const totalRevenue = Math.max(0, subtotal - editForm.discount);
    const totalProfit = totalRevenue - totalCost;

    onUpdateSale({
      ...editingSale,
      customerName: editForm.customerName.trim() || 'ลูกค้าหน้าร้าน',
      customerPhone: editForm.customerPhone.trim(),
      paymentMethod: editForm.paymentMethod,
      discount: editForm.discount,
      note: editForm.note.trim(),
      items: editForm.items,
      totalCost,
      totalRevenue,
      totalProfit,
    });
    setEditingSale(null);
    setEditForm(null);
  };

  const monthData = useMemo(() => {
    const monthSales = sales.filter((s) => getMonthKey(s.date) === selectedMonth);
    const totalRevenue = monthSales.reduce((s, r) => s + r.totalRevenue, 0);
    const totalCost = monthSales.reduce((s, r) => s + r.totalCost, 0);
    const salesProfit = monthSales.reduce((s, r) => s + r.totalProfit, 0);

    const pawnInterest = pawnTickets
      .filter((t) => {
        const refDate = t.redeemedDate || t.pawnDate;
        return getMonthKey(refDate) === selectedMonth && t.interestEarned > 0;
      })
      .reduce((s, t) => s + t.interestEarned, 0);

    const totalCombinedProfit = salesProfit + pawnInterest;
    const margin = totalRevenue > 0 ? ((salesProfit / totalRevenue) * 100).toFixed(1) : '0.0';

    const catMap = new Map<string, { revenue: number; profit: number; qty: number }>();
    monthSales.forEach((sale) => {
      sale.items.forEach((it) => {
        const prev = catMap.get(it.category) || { revenue: 0, profit: 0, qty: 0 };
        const rev = it.sellingPrice * it.qty;
        const prof = (it.sellingPrice - it.costPrice) * it.qty;
        catMap.set(it.category, {
          revenue: prev.revenue + rev,
          profit: prev.profit + prof,
          qty: prev.qty + it.qty,
        });
      });
    });

    const categories = Array.from(catMap.entries())
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.revenue - a.revenue);

    return {
      monthSales,
      totalRevenue,
      totalCost,
      salesProfit,
      pawnInterest,
      totalCombinedProfit,
      margin,
      categories,
    };
  }, [sales, pawnTickets, selectedMonth]);

  const filteredSales = useMemo(() => {
    if (!saleSearch.trim()) return monthData.monthSales;
    return monthData.monthSales.filter((s) => {
      const itemText = s.items.map((it) => `${it.name} ${it.sku} ${it.category}`).join(' ');
      const hay = `${s.invoiceNo} ${s.customerName} ${s.customerPhone} ${s.paymentMethod} ${s.note ?? ''} ${itemText}`;
      return matchesKeywords(hay, saleSearch);
    });
  }, [monthData.monthSales, saleSearch]);

  const handleExportCSV = () => {
    const headers = ['เลขที่บิล', 'วันที่', 'ลูกค้า', 'ช่องทาง', 'ต้นทุนรวม', 'ยอดขายสุทธิ', 'กำไร'];
    const rows = monthData.monthSales.map((s) => [
      s.invoiceNo,
      s.date,
      `"${s.customerName}"`,
      s.paymentMethod,
      s.totalCost,
      s.totalRevenue,
      s.totalProfit,
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `monthly-report-${selectedMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Month Selector Header */}
      <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">สรุปยอดขาย & กำไรรายเดือน</h2>
            <p className="text-xs text-neutral-400">
              แสดงยอดขาย ต้นทุน กำไรสุทธิ และดอกเบี้ยรับจากจำนำ
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-black border border-neutral-700 text-sm text-white focus:outline-none focus:border-red-500"
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-100 text-xs font-medium border border-neutral-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>ยอดขายรวม ({monthData.monthSales.length} บิล)</span>
            <BarChart3 className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-bold font-mono-num text-white mt-1.5">
            {formatTHB(monthData.totalRevenue)}
          </div>
        </div>

        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>ต้นทุนสินค้ารวม</span>
            <Wallet className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono-num text-amber-400 mt-1.5">
            {formatTHB(monthData.totalCost)}
          </div>
        </div>

        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>กำไรจากการขาย (Margin {monthData.margin}%)</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono-num text-emerald-400 mt-1.5">
            +{formatTHB(monthData.salesProfit)}
          </div>
        </div>

        <div className="bg-neutral-900/90 border border-emerald-500/30 rounded-2xl p-4 bg-gradient-to-br from-slate-900 to-emerald-950/20">
          <div className="flex items-center justify-between text-xs text-neutral-300">
            <span>กำไรสุทธิรวม (ขาย + ดอกเบี้ยจำนำ)</span>
            <Landmark className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono-num text-emerald-300 mt-1.5">
            +{formatTHB(monthData.totalCombinedProfit)}
          </div>
          <div className="text-[11px] text-neutral-400 mt-0.5">
            รวมดอกเบี้ยจำนำ {formatTHB(monthData.pawnInterest)}
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-neutral-100">สัดส่วนยอดขายตามหมวดหมู่</h3>
        {monthData.categories.length === 0 ? (
          <p className="text-xs text-neutral-500 py-4">ยังไม่มีรายการขายในเดือนนี้</p>
        ) : (
          <div className="space-y-3">
            {monthData.categories.map((cat) => {
              const pct =
                monthData.totalRevenue > 0
                  ? Math.round((cat.revenue / monthData.totalRevenue) * 100)
                  : 0;
              return (
                <div key={cat.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-neutral-100">
                      {cat.name} <span className="text-neutral-500">({cat.qty} ชิ้น)</span>
                    </span>
                    <div className="font-mono-num flex items-center gap-3">
                      <span className="text-emerald-400">กำไร +{formatTHB(cat.profit)}</span>
                      <span className="text-white font-semibold">
                        {formatTHB(cat.revenue)} ({pct}%)
                      </span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-neutral-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-red-500"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sales History Table + Search */}
      <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-red-400" />
            <h3 className="text-sm font-semibold text-white">
              ประวัติบิลขายประจำเดือน {formatMonthLabel(selectedMonth)}
            </h3>
          </div>
          <div className="relative min-w-[240px] flex-1 max-w-sm">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={saleSearch}
              onChange={(e) => setSaleSearch(e.target.value)}
              placeholder="ค้นหาเลขบิล, ชื่อลูกค้า, ชื่อสินค้า..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 bg-black/60 text-[11px] uppercase tracking-wider text-neutral-400">
                <th className="py-3 px-4">เลขที่บิล / วันที่</th>
                <th className="py-3 px-3">ลูกค้า</th>
                <th className="py-3 px-3">รายการสินค้า</th>
                <th className="py-3 px-3 text-right">ต้นทุน</th>
                <th className="py-3 px-3 text-right">ยอดขาย</th>
                <th className="py-3 px-3 text-right">กำไร</th>
                <th className="py-3 px-4 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/70 text-sm">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-neutral-500 text-xs">
                    {saleSearch
                      ? `ไม่พบประวัติบิลขายที่ตรงกับ "${saleSearch}"`
                      : 'ไม่มีรายการขายในเดือนนี้'}
                  </td>
                </tr>
              ) : (
                filteredSales.map((s) => (
                  <tr key={s.id} className="hover:bg-neutral-800/30">
                    <td className="py-3 px-4">
                      <div className="font-mono-num text-xs font-semibold text-red-300">
                        {s.invoiceNo}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-0.5">
                        {formatDateTime(s.date)}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <div className="text-neutral-100 font-medium">{s.customerName}</div>
                      <div className="text-neutral-400">{s.paymentMethod}</div>
                    </td>
                    <td className="py-3 px-3 text-xs text-neutral-300">
                      {s.items.map((it, i) => (
                        <div key={i}>
                          • {it.name} <span className="text-neutral-500">x{it.qty}</span>
                        </div>
                      ))}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-xs text-amber-400">
                      {formatTHB(s.totalCost)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-xs text-white font-semibold">
                      {formatTHB(s.totalRevenue)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-xs text-emerald-400 font-bold">
                      +{formatTHB(s.totalProfit)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onPrintSale(s)}
                          className="p-1.5 rounded-lg bg-neutral-800 text-emerald-400 hover:bg-neutral-700 cursor-pointer"
                          title="พิมพ์ใบเสร็จ / ใบรับประกัน"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditSale(s)}
                          className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:bg-neutral-700 cursor-pointer"
                          title="แก้ไขข้อมูลการขาย"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSale(s.id)}
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                          title="ลบบิล (คืนสต็อก)"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Sale Modal */}
      {editingSale && editForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setEditingSale(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-neutral-900 border border-neutral-700 rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-modal-in"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">
                  แก้ไขข้อมูลการขาย ({editingSale.invoiceNo})
                </h3>
                <p className="text-xs text-neutral-400">
                  {formatDateTime(editingSale.date)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingSale(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">ชื่อลูกค้า</label>
                  <input
                    value={editForm.customerName}
                    onChange={(e) =>
                      setEditForm({ ...editForm, customerName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">เบอร์โทร</label>
                  <input
                    value={editForm.customerPhone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, customerPhone: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1">ช่องทางชำระเงิน</label>
                <select
                  value={editForm.paymentMethod}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      paymentMethod: e.target.value as PaymentMethod,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                >
                  <option value="โอนเงิน / QR">โอนเงิน / QR</option>
                  <option value="เงินสด">เงินสด</option>
                  <option value="บัตรเครดิต">บัตรเครดิต</option>
                </select>
              </div>

              {/* Editable items */}
              <div className="space-y-2">
                <label className="block text-xs text-neutral-400">รายการสินค้า & ราคาขายจริง</label>
                {editForm.items.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-black/70 border border-neutral-800 space-y-2"
                  >
                    <div className="text-xs font-medium text-white">{it.name}</div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-neutral-500">ต้นทุน/ชิ้น</span>
                        <div className="font-mono-num text-amber-400 font-semibold mt-1">
                          {formatTHB(it.costPrice)}
                        </div>
                      </div>
                      <div>
                        <label className="block text-neutral-400 mb-0.5">จำนวน</label>
                        <input
                          type="number"
                          min={1}
                          value={it.qty}
                          onChange={(e) => {
                            const next = [...editForm.items];
                            next[idx] = { ...it, qty: Math.max(1, Number(e.target.value)) };
                            setEditForm({ ...editForm, items: next });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 font-mono-num text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-emerald-400 mb-0.5">ราคาขาย/ชิ้น</label>
                        <input
                          type="number"
                          min={0}
                          value={it.sellingPrice}
                          onChange={(e) => {
                            const next = [...editForm.items];
                            next[idx] = {
                              ...it,
                              sellingPrice: Math.max(0, Number(e.target.value)),
                            };
                            setEditForm({ ...editForm, items: next });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-emerald-500/50 font-mono-num text-emerald-300"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">ส่วนลด (บาท)</label>
                  <input
                    type="number"
                    min={0}
                    value={editForm.discount}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        discount: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 font-mono-num text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">หมายเหตุ</label>
                  <input
                    value={editForm.note}
                    onChange={(e) => setEditForm({ ...editForm, note: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingSale(null)}
                className="px-4 py-2 rounded-xl bg-neutral-800 text-neutral-300 text-sm"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm cursor-pointer"
              >
                บันทึกการแก้ไข
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
