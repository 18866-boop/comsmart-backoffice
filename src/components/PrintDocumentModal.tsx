import React from 'react';
import { Printer, X } from 'lucide-react';
import { PawnTicket, SaleRecord } from '../types';
import { formatDateShort, formatDateTime, formatTHB } from '../utils/format';

export type PrintDocument =
  | { type: 'pawn'; ticket: PawnTicket }
  | { type: 'sale'; sale: SaleRecord };

interface PrintDocumentModalProps {
  doc: PrintDocument | null;
  onClose: () => void;
}

export const PrintDocumentModal: React.FC<PrintDocumentModalProps> = ({ doc, onClose }) => {
  if (!doc) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white text-black rounded-2xl shadow-2xl overflow-hidden print-only-sheet"
      >
        {/* Top Action Bar (Hidden when printing) */}
        <div className="no-print px-6 py-3.5 bg-neutral-900 text-white flex items-center justify-between border-b border-neutral-800">
          <span className="text-sm font-semibold">
            {doc.type === 'pawn'
              ? `ตัวอย่างใบรับฝากจำนำ (${doc.ticket.ticketNo})`
              : `ตัวอย่างใบเสร็จ / ใบรับประกัน (${doc.sale.invoiceNo})`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              สั่งพิมพ์เลย (Print)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper Content */}
        <div className="p-8 space-y-5 text-sm text-neutral-900 bg-white">
          {/* Shop Header */}
          <div className="flex items-start justify-between border-b-2 border-black pb-4">
            <div>
              <div className="text-2xl font-bold tracking-tight">
                COM<span className="text-red-600">SMART</span>
              </div>
              <div className="text-xs text-neutral-600 mt-0.5">
                ศูนย์รวมคอมพิวเตอร์มือสอง & บริการรับฝากจำนำสินค้าไอที
              </div>
            </div>
            <div className="text-right">
              <div className="text-base font-bold">
                {doc.type === 'pawn' ? 'ใบรับฝากจำนำสินค้า' : 'ใบเสร็จรับเงิน / ใบรับประกัน'}
              </div>
              <div className="font-mono-num text-xs font-semibold mt-0.5">
                เลขที่: {doc.type === 'pawn' ? doc.ticket.ticketNo : doc.sale.invoiceNo}
              </div>
              <div className="text-xs text-neutral-600">
                วันที่:{' '}
                {doc.type === 'pawn'
                  ? formatDateShort(doc.ticket.pawnDate)
                  : formatDateTime(doc.sale.date)}
              </div>
            </div>
          </div>

          {doc.type === 'pawn' ? (
            <>
              {/* Customer Info */}
              <div className="grid grid-cols-2 gap-3 bg-neutral-100 p-3.5 rounded-lg text-xs">
                <div>
                  <span className="text-neutral-500">ชื่อผู้ฝากจำนำ:</span>{' '}
                  <strong className="text-black">{doc.ticket.customerName}</strong>
                </div>
                <div>
                  <span className="text-neutral-500">เบอร์โทรศัพท์:</span>{' '}
                  <strong className="text-black">{doc.ticket.customerPhone || '-'}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-neutral-500">เลขบัตรประชาชน:</span>{' '}
                  <strong className="font-mono-num text-black">
                    {doc.ticket.customerIdCard || '-'}
                  </strong>
                </div>
              </div>

              {/* Item Details */}
              <div className="border border-neutral-300 rounded-lg p-4 space-y-2">
                <div className="font-bold text-base">{doc.ticket.itemName}</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-neutral-500">หมวดหมู่:</span> {doc.ticket.category}
                  </div>
                  <div>
                    <span className="text-neutral-500">Serial Number:</span>{' '}
                    <span className="font-mono-num font-semibold">
                      {doc.ticket.serialNumber || '-'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-neutral-500">สภาพสินค้า:</span> {doc.ticket.specs || '-'}
                  </div>
                  <div className="col-span-2">
                    <span className="text-neutral-500">อุปกรณ์ที่รับฝากไว้:</span>{' '}
                    {doc.ticket.accessories || '-'}
                  </div>
                </div>
              </div>

              {/* Amount & Terms */}
              <div className="grid grid-cols-3 gap-3 border border-black rounded-lg p-4 text-center">
                <div>
                  <div className="text-xs text-neutral-600">ยอดรับจำนำ (เงินต้น)</div>
                  <div className="text-lg font-bold font-mono-num mt-0.5">
                    {formatTHB(doc.ticket.pawnAmount)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-600">อัตราดอกเบี้ย</div>
                  <div className="text-lg font-bold font-mono-num mt-0.5">
                    {doc.ticket.interestRate}% / เดือน
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-600">วันครบกำหนดไถ่ถอน</div>
                  <div className="text-base font-bold mt-1">
                    {formatDateShort(doc.ticket.dueDate)}
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-neutral-600 leading-relaxed border-t border-neutral-200 pt-3">
                <strong>เงื่อนไข:</strong> ผู้ฝากจำนำรับรองว่าทรัพย์สินที่นำมาฝากเป็นกรรมสิทธิ์ของตนเองโดยชอบด้วยกฎหมาย
                หากพ้นกำหนดไถ่ถอนและไม่ติดต่อต่อดอกเบี้ย ทางร้านขอสงวนสิทธิ์ในการตัดหลุดจำนำตามข้อตกลง
              </div>

              {/* Signature Lines */}
              <div className="grid grid-cols-2 gap-8 pt-8 text-center text-xs">
                <div>
                  <div className="border-b border-black pb-6 mb-1.5"></div>
                  <div>ลงชื่อผู้ฝากจำนำ ({doc.ticket.customerName})</div>
                </div>
                <div>
                  <div className="border-b border-black pb-6 mb-1.5"></div>
                  <div>ลงชื่อผู้รับจำนำ (ร้าน COMSMART)</div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Sale Customer Info */}
              <div className="grid grid-cols-2 gap-3 bg-neutral-100 p-3.5 rounded-lg text-xs">
                <div>
                  <span className="text-neutral-500">ลูกค้า:</span>{' '}
                  <strong className="text-black">{doc.sale.customerName}</strong>
                </div>
                <div>
                  <span className="text-neutral-500">เบอร์โทร:</span>{' '}
                  <strong className="text-black">{doc.sale.customerPhone || '-'}</strong>
                </div>
                <div>
                  <span className="text-neutral-500">ชำระเงินโดย:</span>{' '}
                  <strong className="text-black">{doc.sale.paymentMethod}</strong>
                </div>
              </div>

              {/* Sale Items Table (Customer-facing: NO Cost Price shown!) */}
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-black text-left">
                    <th className="py-2">รายการสินค้า</th>
                    <th className="py-2 text-center">จำนวน</th>
                    <th className="py-2 text-right">ราคา/ชิ้น</th>
                    <th className="py-2 text-right">รวม</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {doc.sale.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-2">
                        <div className="font-semibold">{it.name}</div>
                        <div className="text-[11px] text-neutral-500 font-mono-num">{it.sku}</div>
                      </td>
                      <td className="py-2.5 text-center font-mono-num">{it.qty}</td>
                      <td className="py-2.5 text-right font-mono-num">
                        {formatTHB(it.sellingPrice)}
                      </td>
                      <td className="py-2.5 text-right font-mono-num font-semibold">
                        {formatTHB(it.sellingPrice * it.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t-2 border-black pt-3 space-y-1 text-right">
                {doc.sale.discount > 0 && (
                  <div className="text-xs text-neutral-600">
                    ส่วนลด: -{formatTHB(doc.sale.discount)}
                  </div>
                )}
                <div className="text-lg font-bold">
                  ยอดชำระสุทธิ: <span className="font-mono-num">{formatTHB(doc.sale.totalRevenue)}</span>
                </div>
              </div>

              <div className="text-[11px] text-neutral-600 border-t border-neutral-200 pt-3">
                <strong>หมายเหตุการรับประกัน:</strong> สินค้ามือสองรับประกันร้านตามเงื่อนไขที่ระบุ (ห้ามแกะวอยด์, ห้ามตกแตก, ไหม้, โดนน้ำ)
                {doc.sale.note && <div className="mt-1">หมายเหตุเพิ่มเติม: {doc.sale.note}</div>}
              </div>

              <div className="grid grid-cols-2 gap-8 pt-8 text-center text-xs">
                <div>
                  <div className="border-b border-black pb-6 mb-1.5"></div>
                  <div>ลงชื่อผู้รับสินค้า</div>
                </div>
                <div>
                  <div className="border-b border-black pb-6 mb-1.5"></div>
                  <div>ลงชื่อผู้ขาย (ร้าน COMSMART)</div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
