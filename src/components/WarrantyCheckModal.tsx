import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  X,
  ExternalLink,
  Copy,
  Check,
  Search,
} from 'lucide-react';
import { PawnTicket, Product } from '../types';
import { lookupBySerialNumber } from '../utils/snLookup';

interface WarrantyCheckModalProps {
  isOpen: boolean;
  initialSn?: string;
  products: Product[];
  pawnTickets: PawnTicket[];
  onClose: () => void;
}

interface WarrantyPortal {
  id: string;
  name: string;
  category: 'ตัวแทนไทย' | 'แบรนด์ผู้ผลิต';
  url: string;
  keywords: string[];
}

const WARRANTY_PORTALS: WarrantyPortal[] = [
  {
    id: 'synnex',
    name: 'Synnex Thailand',
    category: 'ตัวแทนไทย',
    url: 'https://www.synnex.co.th/th/service/check_warranty.aspx',
    keywords: ['synnex', 'asus', 'logitech', 'kingston'],
  },
  {
    id: 'strek',
    name: 'Strek Thailand',
    category: 'ตัวแทนไทย',
    url: 'https://www.strek.co.th/warranty/',
    keywords: ['strek', 'amd', 'gigabyte', 'ryzen'],
  },
  {
    id: 'ascenti',
    name: 'Ascenti Resources',
    category: 'ตัวแทนไทย',
    url: 'https://www.ascenti.co.th/check-warranty/',
    keywords: ['ascenti', 'samsung', 'galax', 'msi'],
  },
  {
    id: 'ingram',
    name: 'Ingram Micro / Scanner',
    category: 'ตัวแทนไทย',
    url: 'https://th.ingrammicro.com/',
    keywords: ['ingram', 'scanner', 'intel', 'corsair'],
  },
  {
    id: 'asus',
    name: 'ASUS Official',
    category: 'แบรนด์ผู้ผลิต',
    url: 'https://www.asus.com/th/support/warranty-status-inquiry/',
    keywords: ['asus', 'rog', 'tuf', 'r4nr'],
  },
  {
    id: 'gigabyte',
    name: 'Gigabyte Official',
    category: 'แบรนด์ผู้ผลิต',
    url: 'https://www.gigabyte.com/Support/Warranty',
    keywords: ['gigabyte', 'aorus', 'sn2410'],
  },
  {
    id: 'msi',
    name: 'MSI Official',
    category: 'แบรนด์ผู้ผลิต',
    url: 'https://th.msi.com/page/warranty',
    keywords: ['msi'],
  },
  {
    id: 'apple',
    name: 'Apple Coverage',
    category: 'แบรนด์ผู้ผลิต',
    url: 'https://checkcoverage.apple.com/',
    keywords: ['apple', 'macbook', 'c02', 'fvf'],
  },
  {
    id: 'dell',
    name: 'Dell Support',
    category: 'แบรนด์ผู้ผลิต',
    url: 'https://www.dell.com/support/home/th-th',
    keywords: ['dell', 'alienware'],
  },
  {
    id: 'lenovo',
    name: 'Lenovo Warranty',
    category: 'แบรนด์ผู้ผลิต',
    url: 'https://pcsupport.lenovo.com/th/th/warranty-lookup',
    keywords: ['lenovo', 'thinkpad', 'legion'],
  },
];

export const WarrantyCheckModal: React.FC<WarrantyCheckModalProps> = ({
  isOpen,
  initialSn = '',
  products,
  pawnTickets,
  onClose,
}) => {
  const [sn, setSn] = useState(initialSn);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSn(initialSn);
      setCopiedId(null);
    }
  }, [isOpen, initialSn]);

  if (!isOpen) return null;

  const lookup = sn.trim() ? lookupBySerialNumber(sn, products, pawnTickets) : null;
  const matchContext = `${sn} ${lookup?.brand ?? ''} ${lookup?.warranty ?? ''} ${lookup?.name ?? ''}`.toLowerCase();

  const handleOpenPortal = async (portal: WarrantyPortal) => {
    if (sn.trim()) {
      try {
        await navigator.clipboard.writeText(sn.trim());
        setCopiedId(portal.id);
        window.setTimeout(() => setCopiedId(null), 3000);
      } catch {
        // Ignore clipboard errors if permission denied
      }
    }
    window.open(portal.url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyOnly = async () => {
    if (!sn.trim()) return;
    try {
      await navigator.clipboard.writeText(sn.trim());
      setCopiedId('copy-btn');
      window.setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // Ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-neutral-900 border border-neutral-700 rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-800 bg-black/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">เช็คประกันสินค้าทุกค่าย (1-Click Warranty)</h2>
              <p className="text-xs text-neutral-400">
                กรอก SN แล้วกดเลือกค่าย — ระบบจะคัดลอก SN อัตโนมัติและเปิดหน้าเช็คประกันของค่ายนั้นทันที
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* SN Input */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-neutral-300">
              กรอก / สแกน Serial Number (SN)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  autoFocus
                  type="text"
                  value={sn}
                  onChange={(e) => setSn(e.target.value)}
                  placeholder="เช่น C02YM123MD6R, SN-4070S-88412, SN241041008812..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-black border border-neutral-700 font-mono-num text-base text-white focus:outline-none focus:border-red-500"
                />
              </div>
              <button
                type="button"
                onClick={handleCopyOnly}
                disabled={!sn.trim()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-sm text-white border border-neutral-700"
              >
                {copiedId === 'copy-btn' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    คัดลอกแล้ว
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    คัดลอก SN
                  </>
                )}
              </button>
            </div>

            {lookup && lookup.found && (
              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-emerald-400 font-semibold">{lookup.message}: </span>
                  <span className="text-white">{lookup.name}</span>
                </div>
                {lookup.warranty && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium">
                    ประกันในระบบ: {lookup.warranty}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Portals Grid */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-neutral-200">
                เลือกค่าย / ตัวแทนประกันเพื่อเปิดเช็ค (คัดลอก SN ให้อัตโนมัติ)
              </h3>
              {copiedId && copiedId !== 'copy-btn' && (
                <span className="text-xs text-emerald-400 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  คัดลอก SN แล้ว! กดวาง (Ctrl+V / ⌘V) ในหน้าเว็บที่เปิดได้เลย
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {WARRANTY_PORTALS.map((portal) => {
                const isRecommended =
                  sn.trim().length > 0 &&
                  portal.keywords.some((kw) => matchContext.includes(kw));

                return (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => handleOpenPortal(portal)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isRecommended
                        ? 'bg-red-600/20 border-red-500 ring-1 ring-red-500/50'
                        : 'bg-black/60 border-neutral-800 hover:border-neutral-600 hover:bg-neutral-800/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-white">{portal.name}</span>
                        {isRecommended && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-600 text-white font-semibold">
                            แนะนำ
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-neutral-400 mt-0.5">{portal.category}</div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-neutral-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
