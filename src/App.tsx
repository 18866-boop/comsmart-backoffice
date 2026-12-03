import React, { useEffect, useState } from 'react';
import {
  Package,
  Landmark,
  BarChart3,
  Search,
  Cpu,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  ActiveTab,
  PawnTicket,
  PaymentMethod,
  Product,
  SaleRecord,
} from './types';
import {
  INITIAL_PAWN_TICKETS,
  INITIAL_PRODUCTS,
  INITIAL_SALES,
} from './data/seedData';
import { CommandPalette } from './components/CommandPalette';
import { InventoryScreen } from './components/InventoryScreen';
import { PawnScreen } from './components/PawnScreen';
import { ReportsScreen } from './components/ReportsScreen';
import { QuickSellModal } from './components/QuickSellModal';
import { WarrantyCheckModal } from './components/WarrantyCheckModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { PrintDocument, PrintDocumentModal } from './components/PrintDocumentModal';

const STORAGE_KEYS = {
  PRODUCTS: 'comsmart_products_v2',
  SALES: 'comsmart_sales_v2',
  PAWN: 'comsmart_pawn_v2',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('inventory');
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
  );
  const [sales, setSales] = useState<SaleRecord[]>(() =>
    loadFromStorage(STORAGE_KEYS.SALES, INITIAL_SALES)
  );
  const [pawnTickets, setPawnTickets] = useState<PawnTicket[]>(() =>
    loadFromStorage(STORAGE_KEYS.PAWN, INITIAL_PAWN_TICKETS)
  );

  const [highlightedPawnId, setHighlightedPawnId] = useState<string | null>(null);
  const [quickSellProduct, setQuickSellProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [printDoc, setPrintDoc] = useState<PrintDocument | null>(null);
  const [lastCompletedSale, setLastCompletedSale] = useState<SaleRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [warrantyModalOpen, setWarrantyModalOpen] = useState(false);
  const [warrantyInitialSn, setWarrantyInitialSn] = useState('');

  // Global Spotlight Command Palette state
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotlightInitQuery, setSpotlightInitQuery] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PAWN, JSON.stringify(pawnTickets));
  }, [pawnTickets]);

  // Global keyboard shortcut:
  // 1) Cmd+K / Ctrl+K or '/' opens spotlight
  // 2) Typing any single printable character anywhere (outside inputs) opens center-screen spotlight
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (spotlightOpen || quickSellProduct || warrantyModalOpen || viewingProduct) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightInitQuery('');
        setSpotlightOpen(true);
        return;
      }

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isEditable =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable;

      if (isEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        setSpotlightInitQuery('');
        setSpotlightOpen(true);
        return;
      }

      if (e.key.length === 1 && e.key !== ' ') {
        e.preventDefault();
        setSpotlightInitQuery(e.key);
        setSpotlightOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [spotlightOpen, quickSellProduct, warrantyModalOpen, viewingProduct]);

  const handleOpenQuickSell = (product: Product) => {
    if (product.stock <= 0) return;
    setQuickSellProduct(product);
  };

  const handleConfirmQuickSale = ({
    product,
    qty,
    sellingPrice,
    paymentMethod,
    customerName,
  }: {
    product: Product;
    qty: number;
    sellingPrice: number;
    paymentMethod: PaymentMethod;
    customerName: string;
  }) => {
    const totalCost = product.costPrice * qty;
    const totalRevenue = sellingPrice * qty;
    const totalProfit = totalRevenue - totalCost;
    const now = new Date();
    const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const invoiceNo = `INV-${ym}-${String(sales.length + 1).padStart(3, '0')}`;

    const newSale: SaleRecord = {
      id: `s-${Date.now()}`,
      invoiceNo,
      date: now.toISOString(),
      customerName,
      customerPhone: '',
      paymentMethod,
      items: [
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          category: product.category,
          costPrice: product.costPrice,
          sellingPrice,
          qty,
        },
      ],
      discount: 0,
      totalCost,
      totalRevenue,
      totalProfit,
    };

    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, stock: Math.max(0, p.stock - qty) } : p))
    );
    setSales((prev) => [newSale, ...prev]);
    setLastCompletedSale(newSale);
    setToastMessage(
      `ขายสำเร็จ ${invoiceNo} • กำไร ${totalProfit >= 0 ? '+' : ''}฿${totalProfit.toLocaleString('th-TH')}`
    );
    window.setTimeout(() => setToastMessage(null), 6000);
  };

  // Inventory handlers
  const handleAddProduct = (data: Omit<Product, 'id' | 'updatedAt'>) => {
    const newProd: Product = {
      ...data,
      id: `p-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    setProducts((prev) => [newProd, ...prev]);
  };

  const handleUpdateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  // Pawn handlers
  const handleAddPawnTicket = (
    data: Omit<PawnTicket, 'id' | 'ticketNo' | 'status' | 'interestEarned'>
  ) => {
    const ym = data.pawnDate.slice(0, 7).replace('-', '');
    const ticket: PawnTicket = {
      ...data,
      id: `pw-${Date.now()}`,
      ticketNo: `PW-${ym}-${String(pawnTickets.length + 1).padStart(3, '0')}`,
      status: 'กำลังจำนำ',
      interestEarned: 0,
    };
    setPawnTickets((prev) => [ticket, ...prev]);
  };

  const handleUpdatePawnTicket = (updated: PawnTicket) => {
    setPawnTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleDeletePawnTicket = (id: string) => {
    setPawnTickets((prev) => prev.filter((t) => t.id !== id));
  };

  const handleUpdateSale = (updated: SaleRecord) => {
    setSales((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleDeleteSale = (id: string) => {
    const target = sales.find((s) => s.id === id);
    if (target) {
      // Restore stock when a sale is cancelled/deleted
      setProducts((prev) =>
        prev.map((p) => {
          const soldItem = target.items.find((it) => it.productId === p.id);
          return soldItem ? { ...p, stock: p.stock + soldItem.qty } : p;
        })
      );
    }
    setSales((prev) => prev.filter((s) => s.id !== id));
  };

  const handleRedeemPawn = (id: string, interestAmount: number) => {
    const today = new Date().toISOString().slice(0, 10);
    setPawnTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: 'ไถ่ถอนแล้ว',
              redeemedDate: today,
              interestEarned: t.interestEarned + interestAmount,
            }
          : t
      )
    );
  };

  const handleExtendPawn = (id: string, interestAmount: number) => {
    setPawnTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const d = new Date(t.dueDate);
        d.setMonth(d.getMonth() + 1);
        return {
          ...t,
          dueDate: d.toISOString().slice(0, 10),
          interestEarned: t.interestEarned + interestAmount,
        };
      })
    );
  };

  const handleForfeitToStock = (id: string, suggestedPrice: number) => {
    const ticket = pawnTickets.find((t) => t.id === id);
    if (!ticket) return;

    const newProductId = `p-pawn-${Date.now()}`;
    const newProduct: Product = {
      id: newProductId,
      sku: `PAWN-${ticket.ticketNo}`,
      name: `${ticket.itemName} (หลุดจำนำ)`,
      brand: 'หลุดจำนำ',
      category: ticket.category,
      condition: 'หลุดจำนำ',
      specs: ticket.specs || 'สินค้าหลุดจำนำ',
      serialNumber: ticket.serialNumber,
      costPrice: ticket.pawnAmount,
      suggestedPrice,
      stock: 1,
      minStock: 0,
      warranty: 'ประกันร้าน 15 วัน',
      storageLocation: ticket.storageLocation,
      accessories: ticket.accessories,
      deviceCode: ticket.deviceCode,
      note: ticket.note,
      updatedAt: new Date().toISOString(),
    };

    setProducts((prev) => [newProduct, ...prev]);
    setPawnTickets((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: 'หลุดจำนำ', convertedProductId: newProductId } : t
      )
    );
  };

  const handleResetDemo = () => {
    setProducts(INITIAL_PRODUCTS);
    setSales(INITIAL_SALES);
    setPawnTickets(INITIAL_PAWN_TICKETS);
  };

  const navItems: { id: ActiveTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'inventory', label: 'สต็อกในร้าน', icon: Package, badge: products.length },
    {
      id: 'pawn',
      label: 'หมวดหมู่จำนำ',
      icon: Landmark,
      badge: pawnTickets.filter((t) => t.status === 'กำลังจำนำ').length || undefined,
    },
    { id: 'reports', label: 'สรุปยอดรายเดือน', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Top Enterprise Navbar */}
      <header className="no-print sticky top-0 z-30 border-b border-neutral-800/90 bg-black/90 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center shadow-lg shadow-red-600/30 border border-red-500/40">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="font-bold text-base sm:text-xl tracking-tight text-white flex items-center gap-2">
                <span>
                  COM<span className="text-red-500">SMART</span>
                </span>
                <span className="hidden md:inline-block text-xs px-2.5 py-0.5 rounded-full bg-red-600/20 text-red-300 border border-red-500/40 font-medium">
                  จัดการหลังร้าน
                </span>
              </div>
              <div className="text-xs text-neutral-400 hidden sm:block">
                ระบบจัดการสต็อกร้านคอมพิวเตอร์ • จำนำ • สรุปยอดรายเดือน
              </div>
            </div>
          </div>

          {/* Center Search Trigger */}
          <button
            onClick={() => {
              setSpotlightInitQuery('');
              setSpotlightOpen(true);
            }}
            className="hidden md:flex items-center justify-between gap-8 px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-700/80 hover:border-red-500/70 text-sm text-neutral-400 hover:text-neutral-100 transition-all"
          >
            <span className="flex items-center gap-2">
              <Search className="w-4 h-4 text-red-400" />
              พิมพ์ปุ่มใดก็ได้เพื่อค้นหาสินค้า...
            </span>
            <kbd className="px-2 py-0.5 rounded bg-neutral-800 border border-neutral-700 font-mono-num text-xs">
              Ctrl+K / ⌘K
            </kbd>
          </button>

          {/* Right Actions: Warranty Check + Reset Demo */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setWarrantyInitialSn('');
                setWarrantyModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              title="เช็คประกันสินค้าทุกค่ายด้วย SN"
            >
              <ShieldCheck className="w-4 h-4 text-red-400" />
              <span>เช็คประกัน</span>
            </button>
            <button
              onClick={handleResetDemo}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900 transition-colors"
              title="รีเซ็ตข้อมูลตัวอย่างเริ่มต้น"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">รีเซ็ตข้อมูล</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-[1600px] mx-auto px-5 sm:px-8 flex items-center gap-2 overflow-x-auto pb-3">
          {navItems.map(({ id, label, icon: Icon, badge }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm sm:text-base font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-red-600 text-white shadow-md shadow-red-950/50'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
                {badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-mono-num ${
                      isActive ? 'bg-white/20 text-white' : 'bg-neutral-800 text-neutral-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main key={activeTab} className="no-print flex-1 max-w-[1600px] w-full mx-auto px-5 sm:px-8 py-6 animate-fade-up">
        {activeTab === 'inventory' && (
          <InventoryScreen
            products={products}
            pawnTickets={pawnTickets}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onAddToCartAndGoPOS={handleOpenQuickSell}
            onOpenWarrantyCheck={(sn) => {
              setWarrantyInitialSn(sn);
              setWarrantyModalOpen(true);
            }}
          />
        )}

        {activeTab === 'pawn' && (
          <PawnScreen
            tickets={pawnTickets}
            products={products}
            highlightedId={highlightedPawnId}
            onAddTicket={handleAddPawnTicket}
            onUpdateTicket={handleUpdatePawnTicket}
            onDeleteTicket={handleDeletePawnTicket}
            onRedeemTicket={handleRedeemPawn}
            onExtendTicket={handleExtendPawn}
            onForfeitToStock={handleForfeitToStock}
            onPrintTicket={(ticket) => setPrintDoc({ type: 'pawn', ticket })}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsScreen
            sales={sales}
            pawnTickets={pawnTickets}
            onUpdateSale={handleUpdateSale}
            onDeleteSale={handleDeleteSale}
            onPrintSale={(sale) => setPrintDoc({ type: 'sale', sale })}
          />
        )}
      </main>

      {/* Global Center-Screen Spotlight Search */}
      <CommandPalette
        isOpen={spotlightOpen}
        initialQuery={spotlightInitQuery}
        onClose={() => setSpotlightOpen(false)}
        products={products}
        pawnTickets={pawnTickets}
        onAddToCartAndGoPOS={(product) => setViewingProduct(product)}
        onNavigateTab={(tab) => setActiveTab(tab)}
        onSelectPawnTicket={(ticketId) => {
          setHighlightedPawnId(ticketId);
          setActiveTab('pawn');
        }}
      />

      {/* Product Detail Modal (Opened from Search or Inventory) */}
      <ProductDetailModal
        product={viewingProduct}
        onClose={() => setViewingProduct(null)}
        onSell={handleOpenQuickSell}
        onOpenWarrantyCheck={(sn) => {
          setWarrantyInitialSn(sn);
          setWarrantyModalOpen(true);
        }}
      />

      {/* Quick Sell Split Modal (Left: Cost | Right: Sell) */}
      <QuickSellModal
        product={quickSellProduct}
        onClose={() => setQuickSellProduct(null)}
        onConfirmQuickSale={handleConfirmQuickSale}
      />

      {/* 1-Click Warranty Check Modal */}
      <WarrantyCheckModal
        isOpen={warrantyModalOpen}
        initialSn={warrantyInitialSn}
        products={products}
        pawnTickets={pawnTickets}
        onClose={() => setWarrantyModalOpen(false)}
      />

      {/* 1-Click Print Document Modal */}
      <PrintDocumentModal doc={printDoc} onClose={() => setPrintDoc(null)} />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="no-print fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium shadow-xl shadow-emerald-950/50 flex items-center gap-3">
          <span>{toastMessage}</span>
          {lastCompletedSale && (
            <button
              type="button"
              onClick={() => {
                setPrintDoc({ type: 'sale', sale: lastCompletedSale });
                setToastMessage(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-white text-emerald-700 text-xs font-bold hover:bg-neutral-100 cursor-pointer"
            >
              พิมพ์ใบเสร็จ
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
