import React, { useMemo, useState } from 'react';
import {
  Landmark,
  Plus,
  Search,
  CheckCircle2,
  RefreshCw,
  PackagePlus,
  AlertTriangle,
  X,
  Phone,
  ScanBarcode,
  Edit3,
  Trash2,
  Printer,
} from 'lucide-react';
import { PawnStatus, PawnTicket, Product, ProductCategory } from '../types';
import { formatDateShort, formatTHB, matchesKeywords } from '../utils/format';
import { lookupBySerialNumber } from '../utils/snLookup';

interface PawnScreenProps {
  tickets: PawnTicket[];
  products: Product[];
  highlightedId: string | null;
  onAddTicket: (ticket: Omit<PawnTicket, 'id' | 'ticketNo' | 'status' | 'interestEarned'>) => void;
  onUpdateTicket: (ticket: PawnTicket) => void;
  onDeleteTicket: (id: string) => void;
  onRedeemTicket: (id: string, interestAmount: number) => void;
  onExtendTicket: (id: string, interestAmount: number) => void;
  onForfeitToStock: (id: string, suggestedPrice: number) => void;
  onPrintTicket: (ticket: PawnTicket) => void;
}

const PAWN_CATEGORIES: ProductCategory[] = [
  'Laptop',
  'GPU',
  'CPU',
  'Monitor',
  'Peripherals',
  'RAM',
  'Storage',
];

export const PawnScreen: React.FC<PawnScreenProps> = ({
  tickets,
  products,
  highlightedId,
  onAddTicket,
  onUpdateTicket,
  onDeleteTicket,
  onRedeemTicket,
  onExtendTicket,
  onForfeitToStock,
  onPrintTicket,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ทั้งหมด' | PawnStatus>('ทั้งหมด');
  const [addModal, setAddModal] = useState(false);
  const [editingTicket, setEditingTicket] = useState<PawnTicket | null>(null);
  const [snStatus, setSnStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerIdCard: '',
    itemName: '',
    category: 'Laptop' as ProductCategory,
    serialNumber: '',
    specs: '',
    pawnAmount: 10000,
    interestRate: 5,
    pawnDate: today,
    dueDate: nextMonth,
    storageLocation: '',
    accessories: '',
    deviceCode: '',
    note: '',
  });

  const stats = useMemo(() => {
    const active = tickets.filter((t) => t.status === 'กำลังจำนำ');
    const activePrincipal = active.reduce((s, t) => s + t.pawnAmount, 0);
    const totalInterest = tickets.reduce((s, t) => s + t.interestEarned, 0);
    const overdueCount = active.filter((t) => t.dueDate < today).length;
    return {
      activeCount: active.length,
      activePrincipal,
      totalInterest,
      overdueCount,
    };
  }, [tickets, today]);

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const matchStatus = statusFilter === 'ทั้งหมด' || t.status === statusFilter;
      const hay = `${t.ticketNo} ${t.itemName} ${t.customerName} ${t.customerPhone} ${t.serialNumber} ${t.specs} ${t.storageLocation ?? ''} ${t.accessories ?? ''} ${t.note ?? ''}`;
      return matchStatus && matchesKeywords(hay, search);
    });
  }, [tickets, search, statusFilter]);

  const handleLookupPawnSN = () => {
    const res = lookupBySerialNumber(form.serialNumber, products, tickets);
    setSnStatus({ ok: res.found, msg: res.message });
    if (res.found) {
      setForm((prev) => ({
        ...prev,
        itemName: res.name ?? prev.itemName,
        category: res.category ?? prev.category,
        specs: res.specs ?? prev.specs,
        pawnAmount: res.costPrice ? Math.round(res.costPrice * 0.7) : prev.pawnAmount,
      }));
    }
  };

  const openAddPawnModal = () => {
    setEditingTicket(null);
    setSnStatus(null);
    setForm({
      customerName: '',
      customerPhone: '',
      customerIdCard: '',
      itemName: '',
      category: 'Laptop',
      serialNumber: '',
      specs: '',
      pawnAmount: 10000,
      interestRate: 5,
      pawnDate: today,
      dueDate: nextMonth,
      storageLocation: '',
      accessories: '',
      deviceCode: '',
      note: '',
    });
    setAddModal(true);
  };

  const openEditPawnModal = (t: PawnTicket) => {
    setEditingTicket(t);
    setSnStatus(null);
    setForm({
      customerName: t.customerName,
      customerPhone: t.customerPhone,
      customerIdCard: t.customerIdCard,
      itemName: t.itemName,
      category: t.category,
      serialNumber: t.serialNumber,
      specs: t.specs,
      pawnAmount: t.pawnAmount,
      interestRate: t.interestRate,
      pawnDate: t.pawnDate,
      dueDate: t.dueDate,
      storageLocation: t.storageLocation ?? '',
      accessories: t.accessories ?? '',
      deviceCode: t.deviceCode ?? '',
      note: t.note ?? '',
    });
    setAddModal(true);
  };

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.itemName.trim()) return;
    if (editingTicket) {
      onUpdateTicket({
        ...editingTicket,
        ...form,
      });
    } else {
      onAddTicket(form);
    }
    setAddModal(false);
    setEditingTicket(null);
  };

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4">
          <div className="text-xs text-neutral-400">ตั๋วกำลังจำนำอยู่</div>
          <div className="text-2xl font-bold font-mono-num text-amber-400 mt-1">
            {stats.activeCount} <span className="text-sm font-normal text-neutral-400">ใบ</span>
          </div>
        </div>
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4">
          <div className="text-xs text-neutral-400">เงินต้นปล่อยจำนำคงค้าง</div>
          <div className="text-2xl font-bold font-mono-num text-white mt-1">
            {formatTHB(stats.activePrincipal)}
          </div>
        </div>
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4">
          <div className="text-xs text-neutral-400">รายได้ดอกเบี้ยสะสม</div>
          <div className="text-2xl font-bold font-mono-num text-emerald-400 mt-1">
            {formatTHB(stats.totalInterest)}
          </div>
        </div>
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4">
          <div className="text-xs text-neutral-400">เกินกำหนดไถ่ถอน</div>
          <div className="text-2xl font-bold font-mono-num text-rose-400 mt-1">
            {stats.overdueCount} <span className="text-sm font-normal text-neutral-400">ใบ</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาเลขตั๋ว, ชื่อลูกค้า, เบอร์โทร, รุ่นสินค้า, S/N..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>
          <div className="flex items-center gap-1">
            {(['ทั้งหมด', 'กำลังจำนำ', 'ไถ่ถอนแล้ว', 'หลุดจำนำ'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-neutral-800 text-neutral-400 hover:text-neutral-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={openAddPawnModal}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          รับจำนำใหม่
        </button>
      </div>

      {/* Pawn Ticket Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {filtered.length === 0 ? (
          <div className="lg:col-span-2 bg-neutral-900/60 border border-neutral-800 rounded-2xl py-14 text-center text-neutral-500">
            <Landmark className="w-10 h-10 mx-auto mb-2 opacity-30" />
            ไม่มีรายการจำนำที่ตรงกับเงื่อนไข
          </div>
        ) : (
          filtered.map((t) => {
            const isOverdue = t.status === 'กำลังจำนำ' && t.dueDate < today;
            const monthlyInterest = Math.round((t.pawnAmount * t.interestRate) / 100);
            const isHighlighted = highlightedId === t.id;

            return (
              <div
                key={t.id}
                className={`bg-neutral-900/90 border rounded-2xl p-4 space-y-3 transition-all ${
                  isHighlighted
                    ? 'border-amber-400 ring-2 ring-amber-400/30'
                    : isOverdue
                    ? 'border-rose-500/50'
                    : 'border-neutral-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono-num px-2 py-0.5 rounded bg-neutral-800 text-amber-300 border border-neutral-700">
                        {t.ticketNo}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          t.status === 'กำลังจำนำ'
                            ? isOverdue
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : t.status === 'ไถ่ถอนแล้ว'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-red-500/15 text-red-300 border border-red-500/30'
                        }`}
                      >
                        {isOverdue ? 'เลยกำหนดไถ่ถอน' : t.status}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white mt-1.5">{t.itemName}</h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {t.specs} • S/N: <span className="font-mono-num">{t.serialNumber || '-'}</span>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[11px] text-neutral-400">ยอดรับจำนำ</div>
                    <div className="text-lg font-bold font-mono-num text-amber-400">
                      {formatTHB(t.pawnAmount)}
                    </div>
                    <div className="text-[11px] text-neutral-400 font-mono-num">
                      ดอก {t.interestRate}% ({formatTHB(monthlyInterest)}/ด.)
                    </div>
                    <div className="inline-flex items-center gap-1 mt-1.5">
                      <button
                        type="button"
                        onClick={() => onPrintTicket(t)}
                        className="p-1.5 rounded-lg bg-neutral-800 text-emerald-400 hover:bg-neutral-700 cursor-pointer"
                        title="พิมพ์ใบรับฝากจำนำ"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditPawnModal(t)}
                        className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                        title="แก้ไขตั๋วจำนำ"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTicket(t.id)}
                        className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                        title="ลบตั๋วจำนำ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-neutral-800/80 text-xs">
                  <div>
                    <span className="text-neutral-500">ลูกค้า:</span>{' '}
                    <span className="text-neutral-100 font-medium">{t.customerName}</span>
                    <div className="text-neutral-400 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3" /> {t.customerPhone}
                    </div>
                  </div>
                  <div>
                    <span className="text-neutral-500">วันรับจำนำ:</span>
                    <div className="text-neutral-100 mt-0.5">{formatDateShort(t.pawnDate)}</div>
                  </div>
                  <div>
                    <span className="text-neutral-500">ครบกำหนด:</span>
                    <div
                      className={`mt-0.5 font-medium flex items-center gap-1 ${
                        isOverdue ? 'text-rose-400' : 'text-neutral-100'
                      }`}
                    >
                      {isOverdue && <AlertTriangle className="w-3.5 h-3.5" />}
                      {formatDateShort(t.dueDate)}
                    </div>
                  </div>
                </div>

                {(t.storageLocation || t.accessories || t.deviceCode || t.note) && (
                  <div className="text-xs text-neutral-300 bg-black/60 px-3 py-2.5 rounded-lg border border-neutral-800/80 space-y-1">
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {t.storageLocation && (
                        <span>
                          <strong className="text-amber-400">ที่เก็บ:</strong> {t.storageLocation}
                        </span>
                      )}
                      {t.accessories && (
                        <span>
                          <strong className="text-emerald-400">สายชาร์จ/อุปกรณ์:</strong> {t.accessories}
                        </span>
                      )}
                      {t.deviceCode && (
                        <span>
                          <strong className="text-red-400">รหัส/Code:</strong>{' '}
                          <span className="font-mono-num">{t.deviceCode}</span>
                        </span>
                      )}
                    </div>
                    {t.note && <div className="text-neutral-400">หมายเหตุ: {t.note}</div>}
                  </div>
                )}

                {t.status === 'กำลังจำนำ' ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={() => onRedeemTicket(t.id, monthlyInterest)}
                      className="flex-1 min-w-[120px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-medium transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      ไถ่ถอน ({formatTHB(t.pawnAmount + monthlyInterest)})
                    </button>
                    <button
                      onClick={() => onExtendTicket(t.id, monthlyInterest)}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-medium transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      ต่อดอก (+{formatTHB(monthlyInterest)})
                    </button>
                    <button
                      onClick={() =>
                        onForfeitToStock(t.id, Math.round(t.pawnAmount * 1.25))
                      }
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-xs font-medium transition-colors"
                      title="ตัดหลุดจำนำและนำเข้าสต็อกร้านเพื่อขาย"
                    >
                      <PackagePlus className="w-3.5 h-3.5" />
                      ตัดหลุดเข้าสต็อก
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-neutral-400 pt-1 flex items-center justify-between">
                    <span>
                      {t.status === 'ไถ่ถอนแล้ว'
                        ? `ไถ่ถอนเมื่อ ${t.redeemedDate ? formatDateShort(t.redeemedDate) : '-'}`
                        : 'ตัดหลุดจำนำเข้าสต็อกร้านเรียบร้อยแล้ว'}
                    </span>
                    {t.interestEarned > 0 && (
                      <span className="text-emerald-400 font-mono-num font-semibold">
                        ดอกเบี้ยรับรวม +{formatTHB(t.interestEarned)}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* New Pawn Ticket Modal */}
      {addModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setAddModal(false)}
        >
          <form
            onSubmit={handleSubmitNew}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-neutral-900 border border-neutral-700 rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {editingTicket ? `แก้ไขตั๋วจำนำ (${editingTicket.ticketNo})` : 'เปิดตั๋วรับจำนำใหม่'}
              </h3>
              <button
                type="button"
                onClick={() => setAddModal(false)}
                className="p-1 text-neutral-400 hover:text-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs text-neutral-400 mb-1">ชื่อลูกค้า *</label>
                <input
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1">เบอร์โทรศัพท์ *</label>
                <input
                  required
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-neutral-400 mb-1">เลขบัตรประชาชน</label>
                <input
                  value={form.customerIdCard}
                  onChange={(e) => setForm({ ...form, customerIdCard: e.target.value })}
                  placeholder="1-xxxx-xxxxx-xx-x"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 font-mono-num text-white"
                />
              </div>

              <div className="sm:col-span-2 p-3 rounded-xl bg-black/70 border border-neutral-800 space-y-2">
                <label className="block text-xs font-semibold text-amber-400">
                  สแกน / กรอก Serial Number (SN) เพื่อดึงข้อมูลสินค้าจำนำอัตโนมัติ
                </label>
                <div className="flex gap-2">
                  <input
                    value={form.serialNumber}
                    onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleLookupPawnSN();
                      }
                    }}
                    placeholder="เช่น C02..., R4NR..., SN2410..."
                    className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 font-mono-num text-white focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleLookupPawnSN}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    <ScanBarcode className="w-4 h-4" />
                    ดึงข้อมูล SN
                  </button>
                </div>
                {snStatus && (
                  <div className={`text-xs ${snStatus.ok ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {snStatus.msg}
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-neutral-400 mb-1">ชื่อสินค้า / รุ่นที่นำมาจำนำ *</label>
                <input
                  required
                  value={form.itemName}
                  onChange={(e) => setForm({ ...form, itemName: e.target.value })}
                  placeholder="เช่น MacBook Pro M3 14 นิ้ว"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-neutral-400 mb-1">หมวดหมู่</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as ProductCategory })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white"
                >
                  {PAWN_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-amber-400 mb-1">ยอดรับจำนำ (บาท) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.pawnAmount}
                  onChange={(e) => setForm({ ...form, pawnAmount: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-black border border-amber-500/40 font-mono-num text-amber-300"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1">ดอกเบี้ย (% / เดือน)</label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={form.interestRate}
                  onChange={(e) => setForm({ ...form, interestRate: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 font-mono-num text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1">วันที่รับจำนำ</label>
                <input
                  type="date"
                  value={form.pawnDate}
                  onChange={(e) => setForm({ ...form, pawnDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1">วันครบกำหนด</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-amber-400 mb-1">เก็บไว้ที่ไหน (ตู้/ชั้น)</label>
                <input
                  value={form.storageLocation}
                  onChange={(e) => setForm({ ...form, storageLocation: e.target.value })}
                  placeholder="เช่น ตู้กระจก A2 / ชั้นบนหลังร้าน"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-emerald-400 mb-1">สายชาร์จ / อุปกรณ์ที่รับไว้</label>
                <input
                  value={form.accessories}
                  onChange={(e) => setForm({ ...form, accessories: e.target.value })}
                  placeholder="เช่น สายชาร์จแท้ + กล่อง / เฉพาะเครื่อง"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-red-400 mb-1">รหัสเข้าเครื่อง / Code (ถ้ามี)</label>
                <input
                  value={form.deviceCode}
                  onChange={(e) => setForm({ ...form, deviceCode: e.target.value })}
                  placeholder="เช่น 123456 หรือ ไม่มีรหัส"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 font-mono-num text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1">สภาพสินค้า</label>
                <input
                  value={form.specs}
                  onChange={(e) => setForm({ ...form, specs: e.target.value })}
                  placeholder="เช่น สภาพ 95% มีรอยขนแมว"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-neutral-400 mb-1">หมายเหตุเพิ่มเติม</label>
                <input
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder="เช่น นัดต่อดอกวันที่... / ห้ามลืม..."
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModal(false)}
                className="px-4 py-2 rounded-xl bg-neutral-800 text-neutral-300 text-sm"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm"
              >
                {editingTicket ? 'บันทึกการแก้ไข' : 'บันทึกตั๋วจำนำ'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
