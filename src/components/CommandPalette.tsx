import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Package,
  Landmark,
  ArrowRight,
  CornerDownLeft,
  BarChart3,
  Plus,
  X,
} from 'lucide-react';
import { ActiveTab, PawnTicket, Product } from '../types';
import { formatTHB, matchesKeywords } from '../utils/format';

interface CommandPaletteProps {
  isOpen: boolean;
  initialQuery: string;
  onClose: () => void;
  products: Product[];
  pawnTickets: PawnTicket[];
  onAddToCartAndGoPOS: (product: Product) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onSelectPawnTicket: (ticketId: string) => void;
}

type SearchResultItem =
  | { type: 'product'; product: Product }
  | { type: 'pawn'; ticket: PawnTicket }
  | { type: 'action'; id: string; label: string; sublabel: string; tab: ActiveTab };

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  initialQuery,
  onClose,
  products,
  pawnTickets,
  onAddToCartAndGoPOS,
  onNavigateTab,
  onSelectPawnTicket,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery);
      setSelectedIndex(0);
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
        const len = initialQuery.length;
        inputRef.current?.setSelectionRange(len, len);
      }, 40);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, initialQuery]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();

    const quickActions: SearchResultItem[] = [
      {
        type: 'action',
        id: 'go-inventory',
        label: 'เช็คสต็อกสินค้าในร้าน',
        sublabel: 'ดูรายการอะไหล่ โน้ตบุ๊ก เพิ่มสินค้า หรือกดขาย',
        tab: 'inventory',
      },
      {
        type: 'action',
        id: 'go-pawn',
        label: 'หมวดหมู่รับจำนำ / ไถ่ถอน',
        sublabel: 'จัดการตั๋วจำนำ คิดดอกเบี้ย และตัดหลุดจำนำ',
        tab: 'pawn',
      },
      {
        type: 'action',
        id: 'go-reports',
        label: 'สรุปยอดขาย & กำไรรายเดือน',
        sublabel: 'ดูยอดขาย ต้นทุน กำไรสุทธิ และดอกเบี้ยจำนำ',
        tab: 'reports',
      },
    ];

    if (!q) {
      const topProducts: SearchResultItem[] = products.slice(0, 6).map((p) => ({
        type: 'product',
        product: p,
      }));
      return [...topProducts, ...quickActions];
    }

    const matchedProducts: SearchResultItem[] = products
      .filter((p) => {
        const hay = `${p.name} ${p.sku} ${p.brand} ${p.category} ${p.specs} ${p.serialNumber ?? ''}`;
        return matchesKeywords(hay, q);
      })
      .map((product) => ({ type: 'product', product }));

    const matchedPawns: SearchResultItem[] = pawnTickets
      .filter((t) => {
        const hay = `${t.ticketNo} ${t.itemName} ${t.customerName} ${t.customerPhone} ${t.serialNumber} ${t.specs}`;
        return matchesKeywords(hay, q);
      })
      .map((ticket) => ({ type: 'pawn', ticket }));

    const matchedActions = quickActions.filter((a) =>
      matchesKeywords(a.type === 'action' ? `${a.label} ${a.sublabel}` : '', q)
    );

    return [...matchedProducts, ...matchedPawns, ...matchedActions];
  }, [query, products, pawnTickets]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector(`[data-idx="${selectedIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  const handleSelect = (item: SearchResultItem) => {
    if (item.type === 'product') {
      if (item.product.stock <= 0) return;
      onAddToCartAndGoPOS(item.product);
      onClose();
    } else if (item.type === 'pawn') {
      onSelectPawnTicket(item.ticket.id);
      onClose();
    } else {
      onNavigateTab(item.tab);
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length === 0 ? 0 : (prev - 1 + results.length) % results.length
      );
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-md pt-[8vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-3xl border border-neutral-700 bg-neutral-900 shadow-2xl shadow-black/90 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Header */}
        <div className="flex items-center gap-4 px-6 py-5 border-b border-neutral-800 bg-neutral-900">
          <Search className="w-7 h-7 text-red-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="พิมพ์ชื่อสินค้า, ภาษาไทย (การ์ดจอ, แรม 32 gb), SKU, หรือชื่อลูกค้าจำนำ..."
            className="w-full bg-transparent text-2xl font-medium text-white placeholder:text-neutral-500 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800"
              title="ล้างคำค้นหา"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-3 py-1 text-xs font-mono-num text-neutral-300 bg-neutral-800 border border-neutral-700 rounded-lg">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[66vh] overflow-y-auto p-3.5 space-y-2">
          {results.length === 0 ? (
            <div className="py-16 text-center text-neutral-500">
              <Package className="w-14 h-14 mx-auto mb-3 opacity-40" />
              <p className="text-lg">ไม่พบสินค้า หรือตั๋วจำนำที่ตรงกับ "{query}"</p>
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              if (item.type === 'product') {
                const p = item.product;
                const outOfStock = p.stock <= 0;
                return (
                  <button
                    key={`prod-${p.id}`}
                    data-idx={idx}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => handleSelect(item)}
                    disabled={outOfStock}
                    className={`w-full flex items-center justify-between gap-4 px-5 py-4 rounded-2xl text-left transition-colors ${
                      isSelected
                        ? 'bg-red-600/20 border border-red-500/50'
                        : 'border border-transparent hover:bg-neutral-800/70'
                    } ${outOfStock ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-neutral-800 border border-neutral-700 flex items-center justify-center shrink-0">
                        <Package className="w-6 h-6 text-red-400" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <span className="font-semibold text-lg text-white truncate">
                            {p.name}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-md bg-neutral-800 text-neutral-300 border border-neutral-700 shrink-0">
                            {p.category}
                          </span>
                          {p.condition !== 'มือ 1' && (
                            <span className="text-xs px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
                              {p.condition}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2.5 text-sm text-neutral-400 mt-1">
                          <span className="font-mono-num">{p.sku}</span>
                          <span>•</span>
                          <span>
                            คงเหลือ:{' '}
                            <strong className={p.stock <= p.minStock ? 'text-amber-400' : 'text-emerald-400'}>
                              {p.stock}
                            </strong>
                          </span>
                          <span>•</span>
                          <span>ต้นทุน {formatTHB(p.costPrice)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-xs text-neutral-400">ราคาแนะนำ</div>
                        <div className="text-xl font-bold font-mono-num text-emerald-400">
                          {formatTHB(p.suggestedPrice)}
                        </div>
                      </div>
                      <div className="w-9 h-9 rounded-xl bg-red-600/25 text-red-300 flex items-center justify-center">
                        <Plus className="w-5 h-5" />
                      </div>
                    </div>
                  </button>
                );
              }

              if (item.type === 'pawn') {
                const t = item.ticket;
                return (
                  <button
                    key={`pawn-${t.id}`}
                    data-idx={idx}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => handleSelect(item)}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors ${
                      isSelected
                        ? 'bg-amber-500/15 border border-amber-500/40'
                        : 'border border-transparent hover:bg-neutral-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                        <Landmark className="w-4 h-4 text-amber-400" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-white truncate">
                            {t.itemName}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
                            จำนำ • {t.status}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-400 mt-0.5">
                          <span className="font-mono-num">{t.ticketNo}</span> • {t.customerName} ({t.customerPhone})
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs text-neutral-400">ยอดจำนำ</div>
                      <div className="text-sm font-semibold font-mono-num text-amber-300">
                        {formatTHB(t.pawnAmount)}
                      </div>
                    </div>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  data-idx={idx}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => handleSelect(item)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected
                      ? 'bg-neutral-800 border border-neutral-700'
                      : 'border border-transparent hover:bg-neutral-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center">
                      {item.tab === 'reports' ? (
                        <BarChart3 className="w-4 h-4 text-red-400" />
                      ) : item.tab === 'pawn' ? (
                        <Landmark className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Package className="w-4 h-4 text-emerald-400" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-neutral-100">{item.label}</div>
                      <div className="text-xs text-neutral-400">{item.sublabel}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-neutral-500" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer hints */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-neutral-800 bg-black/60 text-[11px] text-neutral-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 font-mono-num">↑↓</kbd>
              เลือก
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 font-mono-num flex items-center gap-0.5">
                <CornerDownLeft className="w-3 h-3" /> Enter
              </kbd>
              ขายสินค้านี้ / เปิด
            </span>
          </div>
          <span className="text-red-400">Tip: พิมพ์ตัวอักษรใดก็ได้บนคีย์บอร์ดเพื่อค้นหาทันที</span>
        </div>
      </div>
    </div>
  );
};
