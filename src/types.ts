export type ProductCategory =
  | 'CPU'
  | 'GPU'
  | 'RAM'
  | 'Storage'
  | 'Mainboard'
  | 'Laptop'
  | 'Monitor'
  | 'Peripherals'
  | 'Power & Case'
  | 'หลุดจำนำ';

export type ProductCondition = 'มือ 1' | 'มือ 2' | 'หลุดจำนำ';

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  condition: ProductCondition;
  specs: string;
  serialNumber?: string;
  costPrice: number; // ต้นทุน
  suggestedPrice: number; // ราคาแนะนำ/ป้าย
  stock: number;
  minStock: number;
  warranty: string;
  storageLocation?: string; // เก็บไว้ที่ไหน
  accessories?: string; // สายชาร์จ / อุปกรณ์เสริม
  deviceCode?: string; // รหัสผ่านเครื่อง / Code
  note?: string; // หมายเหตุเพิ่มเติม
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  qty: number;
  sellingPrice: number; // ราคาที่กรอกตอนขายจริง (ฝั่งขวา)
}

export interface SaleItem {
  productId: string;
  sku: string;
  name: string;
  category: ProductCategory;
  costPrice: number;
  sellingPrice: number;
  qty: number;
}

export type PaymentMethod = 'เงินสด' | 'โอนเงิน / QR' | 'บัตรเครดิต';

export interface SaleRecord {
  id: string;
  invoiceNo: string;
  date: string; // ISO string
  customerName: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  items: SaleItem[];
  discount: number;
  totalCost: number;
  totalRevenue: number;
  totalProfit: number;
  note?: string;
}

export type PawnStatus = 'กำลังจำนำ' | 'ไถ่ถอนแล้ว' | 'หลุดจำนำ';

export interface PawnTicket {
  id: string;
  ticketNo: string;
  customerName: string;
  customerPhone: string;
  customerIdCard: string;
  itemName: string;
  category: ProductCategory;
  serialNumber: string;
  specs: string;
  pawnAmount: number; // ยอดรับจำนำ (เงินต้น)
  interestRate: number; // ดอกเบี้ย % ต่อเดือน
  pawnDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  status: PawnStatus;
  redeemedDate?: string;
  interestEarned: number; // ดอกเบี้ยที่เก็บได้จริง
  storageLocation?: string; // เก็บไว้ที่ไหน
  accessories?: string; // สายชาร์จ / อุปกรณ์ที่รับไว้
  deviceCode?: string; // รหัสผ่านเครื่อง / Code
  note?: string;
  convertedProductId?: string;
}

export type ActiveTab = 'inventory' | 'pawn' | 'reports';
