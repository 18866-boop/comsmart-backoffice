import React, { useMemo, useState } from 'react';
import {
  Package,
  Plus,
  Search,
  Edit3,
  Trash2,
  ShoppingCart,
  AlertCircle,
  X,
  ScanBarcode,
  ShieldCheck,
} from 'lucide-react';
import { PawnTicket, Product, ProductCategory, ProductCondition } from '../types';
import { formatTHB, matchesKeywords } from '../utils/format';
import { lookupBySerialNumber } from '../utils/snLookup';

interface InventoryScreenProps {
  products: Product[];
  pawnTickets: PawnTicket[];
  onAddProduct: (product: Omit<Product, 'id' | 'updatedAt'>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onAddToCartAndGoPOS: (product: Product) => void;
  onOpenWarrantyCheck: (sn: string) => void;
}

const CATEGORIES: ProductCategory[] = [
  'CPU',
  'GPU',
  'RAM',
  'Storage',
  'Mainboard',
  'Laptop',
  'Monitor',
  'Peripherals',
  'Power & Case',
  'หลุดจำนำ',
];

const CONDITIONS: ProductCondition[] = ['มือ 1', 'มือ 2', 'หลุดจำนำ'];

export const InventoryScreen: React.FC<InventoryScreenProps> = ({
  products,
  pawnTickets,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAddToCartAndGoPOS,
  onOpenWarrantyCheck,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('ทั้งหมด');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [snStatus, setSnStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const [form, setForm] = useState({
    sku: '',
    name: '',
    brand: '',
    category: 'GPU' as ProductCategory,
    condition: 'มือ 1' as ProductCondition,
    specs: '',
    serialNumber: '',
    costPrice: 0,
    suggestedPrice: 0,
    stock: 1,
    minStock: 1,
    warranty: '3 ปี',
    storageLocation: '',
    accessories: '',
    deviceCode: '',
    note: '',
  });

  const openAddModal = () => {
    setEditing(null);
    setSnStatus(null);
    setForm({
      sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      name: '',
      brand: '',
      category: 'GPU',
      condition: 'มือ 1',
      specs: '',
      serialNumber: '',
      costPrice: 0,
      suggestedPrice: 0,
      stock: 1,
      minStock: 1,
      warranty: '3 ปี',
      storageLocation: '',
      accessories: '',
      deviceCode: '',
      note: '',
    });
    setModalOpen(true);
  };

  const handleLookupSN = () => {
    const res = lookupBySerialNumber(form.serialNumber, products, pawnTickets);
    setSnStatus({ ok: res.found, msg: res.message });
    if (res.found) {
      setForm((prev) => ({
        ...prev,
        name: res.name ?? prev.name,
        brand: res.brand ?? prev.brand,
        category: res.category ?? prev.category,
        specs: res.specs ?? prev.specs,
        warranty: res.warranty ?? prev.warranty,
        costPrice: res.costPrice ?? prev.costPrice,
        suggestedPrice: res.suggestedPrice ?? prev.suggestedPrice,
      }));
    }
  };

  const openEditModal = (p: Product) => {
    setEditing(p);
    setForm({
      sku: p.sku,
      name: p.name,
      brand: p.brand,
      category: p.category,
      condition: p.condition,
      specs: p.specs,
      serialNumber: p.serialNumber ?? '',
      costPrice: p.costPrice,
      suggestedPrice: p.suggestedPrice,
      stock: p.stock,
      minStock: p.minStock,
      warranty: p.warranty,
      storageLocation: p.storageLocation ?? '',
      accessories: p.accessories ?? '',
      deviceCode: p.deviceCode ?? '',
      note: p.note ?? '',
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      onUpdateProduct({
        ...editing,
        ...form,
        updatedAt: new Date().toISOString(),
      });
    } else {
      onAddProduct(form);
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCat === 'ทั้งหมด' || p.category === selectedCat;
      const hay = `${p.name} ${p.sku} ${p.brand} ${p.category} ${p.specs} ${p.serialNumber ?? ''}`;
      return matchCat && matchesKeywords(hay, search);
    });
  }, [products, search, selectedCat]);

  const stats = useMemo(() => {
    const totalUnits = products.reduce((s, p) => s + p.stock, 0);
    const totalCostValue = products.reduce((s, p) => s + p.costPrice * p.stock, 0);
    const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
    return { totalUnits, totalCostValue, lowStockCount };
  }, [products]);

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4">
          <div className="text-xs text-neutral-400">รายการสินค้าในร้าน</div>
          <div className="text-2xl font-bold font-mono-num text-white mt-1">
            {products.length} <span className="text-sm font-normal text-neutral-400">รุ่น ({stats.totalUnits} ชิ้น)</span>
          </div>
        </div>
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4">
          <div className="text-xs text-neutral-400">มูลค่าต้นทุนสต็อกรวม</div>
          <div className="text-2xl font-bold font-mono-num text-amber-400 mt-1">
            {formatTHB(stats.totalCostValue)}
          </div>
        </div>
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4">
          <div className="text-xs text-neutral-400">สินค้าใกล้หมด / หมดสต็อก</div>
          <div className="text-2xl font-bold font-mono-num text-rose-400 mt-1 flex items-center gap-2">
            {stats.lowStockCount} <span className="text-sm font-normal text-neutral-400">รายการ</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อสินค้า, SKU, Serial Number..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-red-500"
            />
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            เพิ่มสินค้าเข้าสต็อก
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['ทั้งหมด', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                selectedCat === cat
                  ? 'bg-red-600 text-white'
                  : 'bg-neutral-800/80 text-neutral-400 hover:text-neutral-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 bg-black/60 text-[11px] uppercase tracking-wider text-neutral-400">
                <th className="py-3 px-4">สินค้า / สเปค</th>
                <th className="py-3 px-3">หมวดหมู่</th>
                <th className="py-3 px-3 text-right">ต้นทุน</th>
                <th className="py-3 px-3 text-right">ราคาแนะนำ</th>
                <th className="py-3 px-3 text-center">คงเหลือ</th>
                <th className="py-3 px-4 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/70 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-neutral-500">
                    <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    ไม่พบสินค้าในหมวดนี้
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const isLow = p.stock <= p.minStock;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setViewingProduct(p)}
                      className="hover:bg-neutral-800/40 transition-colors cursor-pointer"
                    >
                      <td className="py-4 px-5">
                        <div className="font-semibold text-base text-white">{p.name}</div>
                        <div className="text-xs text-neutral-400 mt-1">
                          <span className="font-mono-num text-red-400">{p.sku}</span> • {p.specs}
                          {p.serialNumber && ` • S/N: ${p.serialNumber}`}
                        </div>
                        {(p.storageLocation || p.accessories || p.deviceCode || p.note) && (
                          <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-neutral-300 mt-1">
                            {p.storageLocation && (
                              <span>
                                <strong className="text-amber-400">ที่เก็บ:</strong> {p.storageLocation}
                              </span>
                            )}
                            {p.accessories && (
                              <span>
                                <strong className="text-emerald-400">สายชาร์จ/อุปกรณ์:</strong> {p.accessories}
                              </span>
                            )}
                            {p.deviceCode && (
                              <span>
                                <strong className="text-red-400">รหัส:</strong>{' '}
                                <span className="font-mono-num">{p.deviceCode}</span>
                              </span>
                            )}
                            {p.note && <span className="text-neutral-400">• {p.note}</span>}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-block text-xs px-2.5 py-1 rounded-md bg-neutral-800 text-neutral-300 border border-neutral-700">
                          {p.category}
                        </span>
                        {p.condition !== 'มือ 1' && (
                          <span className="ml-1.5 inline-block text-xs px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            {p.condition}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right font-mono-num text-base text-amber-400 font-semibold">
                        {formatTHB(p.costPrice)}
                      </td>
                      <td className="py-4 px-4 text-right font-mono-num text-base text-emerald-400 font-semibold">
                        {formatTHB(p.suggestedPrice)}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-mono-num font-semibold ${
                            p.stock === 0
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : isLow
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {isLow && <AlertCircle className="w-3.5 h-3.5" />}
                          {p.stock}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => onAddToCartAndGoPOS(p)}
                            disabled={p.stock <= 0}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold disabled:opacity-30 transition-colors cursor-pointer"
                            title="กดเพื่อขาย (ซ้าย: ต้นทุน / ขวา: ใส่ราคาขาย)"
                          >
                            <ShoppingCart className="w-4 h-4" />
                            ขาย
                          </button>
                          <button
                            onClick={() => onOpenWarrantyCheck(p.serialNumber || p.sku)}
                            className="p-1.5 rounded-lg bg-neutral-800 text-red-400 hover:bg-neutral-700"
                            title="เช็คประกันสินค้านี้"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                            title="แก้ไข"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteProduct(p.id)}
                            className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                            title="ลบ"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-neutral-900 border border-neutral-700 rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {editing ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่เข้าสต็อก'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {/* SN Lookup Bar at the Top */}
              <div className="sm:col-span-2 p-3 rounded-xl bg-black/70 border border-neutral-800 space-y-2">
                <label className="block text-xs font-semibold text-red-400">
                  สแกน / กรอก Serial Number (SN) เพื่อดึงข้อมูลสินค้าอัตโนมัติ
                </label>
                <div className="flex gap-2">
                  <input
                    value={form.serialNumber}
                    onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleLookupSN();
                      }
                    }}
                    placeholder="เช่น C02YM123MD6R, SN-4070S-88412, R4NRCX028..."
                    className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 font-mono-num text-white focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={handleLookupSN}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    <ScanBarcode className="w-4 h-4" />
                    ดึงข้อมูล SN
                  </button>
                </div>
                {snStatus && (
                  <div
                    className={`text-xs ${
                      snStatus.ok ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {snStatus.msg}
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-neutral-400 mb-1">ชื่อสินค้า *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="เช่น ASUS RTX 4070 SUPER 12GB"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1">รหัสสินค้า (SKU)</label>
                <input
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 font-mono-num text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1">ยี่ห้อ (Brand)</label>
                <input
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="ASUS / AMD / Apple"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1">หมวดหมู่</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as ProductCategory })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1">สภาพสินค้า</label>
                <select
                  value={form.condition}
                  onChange={(e) =>
                    setForm({ ...form, condition: e.target.value as ProductCondition })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                >
                  {CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-amber-400 mb-1">ราคาต้นทุน (บาท) *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.costPrice}
                  onChange={(e) => setForm({ ...form, costPrice: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-black border border-amber-500/40 font-mono-num text-amber-300 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs text-emerald-400 mb-1">ราคาแนะนำขาย (บาท)</label>
                <input
                  type="number"
                  min={0}
                  value={form.suggestedPrice}
                  onChange={(e) => setForm({ ...form, suggestedPrice: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-black border border-emerald-500/40 font-mono-num text-emerald-300 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1">จำนวนในสต็อก</label>
                <input
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 font-mono-num text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1">ประกัน</label>
                <input
                  value={form.warranty}
                  onChange={(e) => setForm({ ...form, warranty: e.target.value })}
                  placeholder="เช่น 3 ปี Synnex"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-neutral-400 mb-1">รายละเอียด / สเปค</label>
                <input
                  value={form.specs}
                  onChange={(e) => setForm({ ...form, specs: e.target.value })}
                  placeholder="เช่น 12GB GDDR6X / สภาพ 98% ครบกล่อง"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs text-amber-400 mb-1">เก็บไว้ที่ไหน (ตู้/ชั้น)</label>
                <input
                  value={form.storageLocation}
                  onChange={(e) => setForm({ ...form, storageLocation: e.target.value })}
                  placeholder="เช่น ตู้โชว์หน้า 1 / ชั้น 2 กล่อง B"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs text-emerald-400 mb-1">สายชาร์จ / อุปกรณ์เสริม</label>
                <input
                  value={form.accessories}
                  onChange={(e) => setForm({ ...form, accessories: e.target.value })}
                  placeholder="เช่น สายชาร์จแท้ + กล่อง"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs text-red-400 mb-1">รหัสเข้าเครื่อง / Code (ถ้ามี)</label>
                <input
                  value={form.deviceCode}
                  onChange={(e) => setForm({ ...form, deviceCode: e.target.value })}
                  placeholder="เช่น 123456 หรือ ไม่มี"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 font-mono-num text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1">หมายเหตุเพิ่มเติม</label>
                <input
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder="หมายเหตุอื่นๆ"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-neutral-800 text-neutral-300 text-sm hover:bg-neutral-700"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-medium"
              >
                บันทึกข้อมูล
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Product Detail Modal (Click directly on any product row) */}
      {viewingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setViewingProduct(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-neutral-900 border border-neutral-700 rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-neutral-800 bg-black/60 flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono-num px-2.5 py-0.5 rounded bg-red-600/20 text-red-300 border border-red-500/40">
                    {viewingProduct.sku}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded bg-neutral-800 text-neutral-200 border border-neutral-700">
                    {viewingProduct.category}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    {viewingProduct.condition}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mt-2">{viewingProduct.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingProduct(null)}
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
                    {formatTHB(viewingProduct.costPrice)}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-black/70 border border-neutral-800">
                  <div className="text-xs text-neutral-400">ราคาแนะนำขาย</div>
                  <div className="text-2xl font-bold font-mono-num text-emerald-400 mt-1">
                    {formatTHB(viewingProduct.suggestedPrice)}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-black/70 border border-neutral-800">
                  <div className="text-xs text-neutral-400">คงเหลือในสต็อก</div>
                  <div className="text-2xl font-bold font-mono-num text-white mt-1">
                    {viewingProduct.stock} <span className="text-sm font-normal text-neutral-400">ชิ้น</span>
                  </div>
                </div>
              </div>

              {/* Specs & Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
                  <div className="text-xs text-neutral-400">ยี่ห้อ (Brand)</div>
                  <div className="text-white font-medium mt-0.5">{viewingProduct.brand || '-'}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
                  <div className="text-xs text-neutral-400">ประกัน (Warranty)</div>
                  <div className="text-white font-medium mt-0.5">{viewingProduct.warranty || '-'}</div>
                </div>
                <div className="sm:col-span-2 p-3.5 rounded-xl bg-black/50 border border-neutral-800 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-neutral-400">Serial Number (SN)</div>
                    <div className="text-white font-mono-num font-medium mt-0.5">
                      {viewingProduct.serialNumber || 'ไม่ได้ระบุ'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const sn = viewingProduct.serialNumber || viewingProduct.sku;
                      setViewingProduct(null);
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
                  <div className="text-white mt-0.5">{viewingProduct.specs || '-'}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
                  <div className="text-xs text-amber-400">เก็บไว้ที่ไหน</div>
                  <div className="text-white mt-0.5">{viewingProduct.storageLocation || '-'}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
                  <div className="text-xs text-emerald-400">สายชาร์จ / อุปกรณ์เสริม</div>
                  <div className="text-white mt-0.5">{viewingProduct.accessories || '-'}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
                  <div className="text-xs text-red-400">รหัสเข้าเครื่อง / Code</div>
                  <div className="text-white font-mono-num mt-0.5">{viewingProduct.deviceCode || '-'}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-black/50 border border-neutral-800">
                  <div className="text-xs text-neutral-400">หมายเหตุเพิ่มเติม</div>
                  <div className="text-white mt-0.5">{viewingProduct.note || '-'}</div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 border-t border-neutral-800 bg-black/60 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const prod = viewingProduct;
                  setViewingProduct(null);
                  openEditModal(prod);
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-sm font-medium cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                แก้ไขข้อมูล
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewingProduct(null)}
                  className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-sm cursor-pointer"
                >
                  ปิด
                </button>
                <button
                  type="button"
                  disabled={viewingProduct.stock <= 0}
                  onClick={() => {
                    const prod = viewingProduct;
                    setViewingProduct(null);
                    onAddToCartAndGoPOS(prod);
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
      )}
    </div>
  );
};
