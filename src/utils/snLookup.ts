import { PawnTicket, Product, ProductCategory } from '../types';

export interface SNLookupResult {
  found: boolean;
  source: 'shop_history' | 'sn_database' | 'not_found';
  message: string;
  name?: string;
  brand?: string;
  category?: ProductCategory;
  specs?: string;
  warranty?: string;
  costPrice?: number;
  suggestedPrice?: number;
}

interface SNPatternEntry {
  prefixes: string[];
  brand: string;
  category: ProductCategory;
  name: string;
  specs: string;
  warranty: string;
  costPrice: number;
  suggestedPrice: number;
}

const SN_PATTERN_CATALOG: SNPatternEntry[] = [
  {
    prefixes: ['C02', 'FVF', 'FVH', 'G02'],
    brand: 'Apple',
    category: 'Laptop',
    name: 'Apple MacBook Pro 14" M3 Pro 18GB / 512GB',
    specs: 'Apple M3 Pro / 18GB Unified / 512GB SSD / Liquid Retina XDR',
    warranty: 'AppleCare / ประกันร้าน 30 วัน',
    costPrice: 44000,
    suggestedPrice: 51900,
  },
  {
    prefixes: ['R4NR', 'R5NR', 'M9NR', 'N8NR'],
    brand: 'ASUS',
    category: 'Laptop',
    name: 'ASUS ROG Zephyrus G14 Gaming Laptop',
    specs: 'Ryzen 9 / 16GB DDR5 / 1TB NVMe / RTX 4060 8GB',
    warranty: '2 ปี ASUS Thailand',
    costPrice: 28000,
    suggestedPrice: 33900,
  },
  {
    prefixes: ['SN2410', 'GV-N4080', 'SN-4080'],
    brand: 'Gigabyte',
    category: 'GPU',
    name: 'Gigabyte GeForce RTX 4080 SUPER GAMING OC 16GB',
    specs: '16GB GDDR6X / WINDFORCE 3X / PCIe 4.0',
    warranty: '3 ปี Strek',
    costPrice: 32500,
    suggestedPrice: 37900,
  },
  {
    prefixes: ['SN-4070', '90YV0', 'DUAL-RTX4070'],
    brand: 'ASUS',
    category: 'GPU',
    name: 'ASUS DUAL GeForce RTX 4070 SUPER OC 12GB',
    specs: '12GB GDDR6X / Dual Fan / PCIe 4.0',
    warranty: '3 ปี Synnex',
    costPrice: 20500,
    suggestedPrice: 23900,
  },
  {
    prefixes: ['SN-AMD-78', '100-100000910'],
    brand: 'AMD',
    category: 'CPU',
    name: 'AMD Ryzen 7 7800X3D (AM5)',
    specs: '8 Cores / 16 Threads / 96MB L3 Cache',
    warranty: '3 ปี Strek',
    costPrice: 13200,
    suggestedPrice: 15500,
  },
  {
    prefixes: ['BX80715', 'SN-INT-14'],
    brand: 'Intel',
    category: 'CPU',
    name: 'Intel Core i5-14600K (LGA1700)',
    specs: '14 Cores (6P+8E) / 20 Threads / Up to 5.3GHz',
    warranty: '3 ปี Ingram',
    costPrice: 9800,
    suggestedPrice: 11500,
  },
  {
    prefixes: ['S64', 'MZ-V9P', 'SN-SAM-990'],
    brand: 'Samsung',
    category: 'Storage',
    name: 'Samsung 990 PRO 1TB NVMe M.2 Gen4',
    specs: 'Read 7,450 MB/s / Write 6,900 MB/s',
    warranty: '5 ปี Ascenti',
    costPrice: 2950,
    suggestedPrice: 3690,
  },
  {
    prefixes: ['KF560', 'SN-KF-32'],
    brand: 'Kingston',
    category: 'RAM',
    name: 'Kingston FURY Beast RGB 32GB (16x2) DDR5 6000MHz',
    specs: 'DDR5 6000MT/s CL36 EXPO/XMP',
    warranty: 'Lifetime',
    costPrice: 3650,
    suggestedPrice: 4490,
  },
  {
    prefixes: ['CP-9020', 'SN-COR-850'],
    brand: 'Corsair',
    category: 'Power & Case',
    name: 'Corsair RM850e 850W 80+ Gold ATX 3.0',
    specs: 'Fully Modular / PCIe 5.0 12VHPWR',
    warranty: '7 ปี Scanner',
    costPrice: 3450,
    suggestedPrice: 4290,
  },
  {
    prefixes: ['27GP850', 'LG27'],
    brand: 'LG',
    category: 'Monitor',
    name: 'LG UltraGear 27GP850-B 27" Nano IPS 180Hz',
    specs: '2560x1440 QHD / 1ms GtG / G-Sync Compatible',
    warranty: '3 ปี LG Thailand',
    costPrice: 8900,
    suggestedPrice: 10900,
  },
  {
    prefixes: ['910-006', 'SN-LOGI'],
    brand: 'Logitech',
    category: 'Peripherals',
    name: 'Logitech G PRO X SUPERLIGHT 2 Wireless',
    specs: '60g / HERO 2 32K Sensor / LIGHTSPEED',
    warranty: '2 ปี Synnex',
    costPrice: 4100,
    suggestedPrice: 4990,
  },
];

export function lookupBySerialNumber(
  rawSn: string,
  products: Product[],
  pawnTickets: PawnTicket[]
): SNLookupResult {
  const sn = rawSn.trim().toUpperCase();
  if (!sn) {
    return {
      found: false,
      source: 'not_found',
      message: 'กรุณากรอกเลข Serial Number ก่อนกดดึงข้อมูล',
    };
  }

  // 1. Check existing shop products
  const matchedProduct = products.find(
    (p) =>
      p.serialNumber?.toUpperCase() === sn ||
      p.sku.toUpperCase() === sn
  );
  if (matchedProduct) {
    return {
      found: true,
      source: 'shop_history',
      message: `พบข้อมูลจากสต็อกร้าน (${matchedProduct.sku})`,
      name: matchedProduct.name,
      brand: matchedProduct.brand,
      category: matchedProduct.category,
      specs: matchedProduct.specs,
      warranty: matchedProduct.warranty,
      costPrice: matchedProduct.costPrice,
      suggestedPrice: matchedProduct.suggestedPrice,
    };
  }

  // 2. Check existing pawn tickets
  const matchedPawn = pawnTickets.find(
    (t) => t.serialNumber.toUpperCase() === sn
  );
  if (matchedPawn) {
    return {
      found: true,
      source: 'shop_history',
      message: `พบประวัติจากตั๋วจำนำ (${matchedPawn.ticketNo})`,
      name: matchedPawn.itemName,
      category: matchedPawn.category,
      specs: matchedPawn.specs,
      costPrice: matchedPawn.pawnAmount,
      suggestedPrice: Math.round(matchedPawn.pawnAmount * 1.25),
    };
  }

  // 3. Check known manufacturer SN prefixes
  const patternMatch = SN_PATTERN_CATALOG.find((entry) =>
    entry.prefixes.some((prefix) => sn.startsWith(prefix.toUpperCase()))
  );
  if (patternMatch) {
    return {
      found: true,
      source: 'sn_database',
      message: `ดึงข้อมูลรุ่นจากรหัส SN (${patternMatch.brand}) สำเร็จ`,
      name: patternMatch.name,
      brand: patternMatch.brand,
      category: patternMatch.category,
      specs: patternMatch.specs,
      warranty: patternMatch.warranty,
      costPrice: patternMatch.costPrice,
      suggestedPrice: patternMatch.suggestedPrice,
    };
  }

  return {
    found: false,
    source: 'not_found',
    message: `ไม่พบ SN "${sn}" ในฐานข้อมูลรุ่น — กรอกรายละเอียดด้านล่างเพื่อบันทึกเข้าร้านได้เลย`,
  };
}
