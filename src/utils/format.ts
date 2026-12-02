export function formatTHB(amount: number): string {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('th-TH').format(num);
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getMonthKey(isoOrDate: string): string {
  return isoOrDate.slice(0, 7); // YYYY-MM
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('th-TH', {
    month: 'long',
    year: 'numeric',
  });
}

const THAI_SYNONYMS: Record<string, string[]> = {
  การ์ดจอ: ['gpu', 'rtx', 'gtx', 'rx', 'geforce', 'radeon'],
  กาดจอ: ['gpu', 'rtx', 'gtx', 'rx', 'geforce', 'radeon'],
  ซีพียู: ['cpu', 'ryzen', 'intel', 'core'],
  แรม: ['ram', 'ddr4', 'ddr5', 'memory'],
  เอสเอสดี: ['storage', 'ssd', 'nvme', 'm.2'],
  ฮาร์ดดิส: ['storage', 'ssd', 'hdd', 'nvme'],
  เมนบอร์ด: ['mainboard', 'motherboard', 'b650', 'z790'],
  บอร์ด: ['mainboard', 'motherboard'],
  โน้ตบุ๊ก: ['laptop', 'macbook', 'notebook'],
  โน๊ตบุ๊ค: ['laptop', 'macbook', 'notebook'],
  แล็ปท็อป: ['laptop', 'macbook'],
  แมคบุ๊ค: ['macbook', 'apple'],
  แมค: ['macbook', 'apple'],
  จอ: ['monitor', 'ips', 'hz', 'ultragear'],
  จอมอนิเตอร์: ['monitor', 'ips', 'hz'],
  จอคอม: ['monitor'],
  เมาส์: ['peripherals', 'mouse', 'superlight', 'logitech'],
  เม้าส์: ['peripherals', 'mouse', 'superlight', 'logitech'],
  คีย์บอร์ด: ['peripherals', 'keyboard'],
  พาวเวอร์: ['power', 'psu', 'rm850', '850w', 'corsair'],
  เพาเวอร์: ['power', 'psu', 'rm850', '850w', 'corsair'],
  พาวเวอร์ซัพพลาย: ['power', 'psu'],
  ของใหม่: ['มือ 1'],
  มือหนึ่ง: ['มือ 1'],
  มือ1: ['มือ 1'],
  มือสอง: ['มือ 2'],
  มือ2: ['มือ 2'],
  เอซุส: ['asus'],
  ซัมซุง: ['samsung'],
  คิงส์ตัน: ['kingston'],
  แอปเปิล: ['apple'],
  โลจิเทค: ['logitech'],
  คอร์แซร์: ['corsair'],
  อินเทล: ['intel'],
  เอเอ็มดี: ['amd', 'ryzen'],
};

const THAI_TO_EN_KEYMAP: Record<string, string> = {
  'ๅ': '1', '/': '2', '-': '3', 'ภ': '4', 'ถ': '5', 'ุ': '6', 'ึ': '7', 'ค': '8', 'ต': '9', 'จ': '0',
  'ๆ': 'q', 'ไ': 'w', 'ำ': 'e', 'พ': 'r', 'ะ': 't', 'ั': 'y', 'ี': 'u', 'ร': 'i', 'น': 'o', 'ย': 'p',
  'ฟ': 'a', 'ห': 's', 'ก': 'd', 'ด': 'f', 'เ': 'g', '้': 'h', '่': 'j', 'า': 'k', 'ส': 'l',
  'ผ': 'z', 'ป': 'x', 'แ': 'c', 'อ': 'v', 'ิ': 'b', 'ื': 'n', 'ท': 'm',
  '๐': 'Q', '"': 'W', 'ฎ': 'E', 'ฑ': 'R', 'ธ': 'T', 'ํ': 'Y', '๊': 'U', 'ณ': 'I', 'ฯ': 'O', 'ญ': 'P',
  'ฤ': 'A', 'ฆ': 'S', 'ฏ': 'D', 'โ': 'F', 'ฌ': 'G', '็': 'H', '๋': 'J', 'ษ': 'K', 'ศ': 'L',
  '(': 'Z', ')': 'X', 'ฉ': 'C', 'ฮ': 'V', 'ฺ': 'B', '์': 'N', '?': 'M',
};

function mapThaiKeysToEn(str: string): string {
  return Array.from(str)
    .map((ch) => THAI_TO_EN_KEYMAP[ch] ?? ch)
    .join('')
    .toLowerCase();
}

function tokenMatches(hay: string, hayNoSpace: string, token: string): boolean {
  if (hay.includes(token) || hayNoSpace.includes(token)) return true;

  // Check Thai computer-shop synonyms (exact or prefix match for >= 2 chars)
  for (const [thaiWord, aliases] of Object.entries(THAI_SYNONYMS)) {
    if (thaiWord === token || (token.length >= 2 && thaiWord.startsWith(token))) {
      if (aliases.some((alias) => hay.includes(alias))) return true;
    }
  }

  // Check Thai-to-English keyboard layout (if user forgot to switch language)
  const mappedEn = mapThaiKeysToEn(token);
  if (mappedEn !== token && (hay.includes(mappedEn) || hayNoSpace.includes(mappedEn))) {
    return true;
  }

  return false;
}

export function matchesKeywords(haystackText: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const hay = haystackText.toLowerCase();
  const hayNoSpace = hay.replace(/\s+/g, '');
  const qNoSpace = q.replace(/\s+/g, '');

  if (hayNoSpace.includes(qNoSpace)) return true;

  const mappedWhole = mapThaiKeysToEn(qNoSpace);
  if (mappedWhole !== qNoSpace && hayNoSpace.includes(mappedWhole)) return true;

  const tokens = q.split(/\s+/).filter(Boolean);
  return tokens.every((token) => tokenMatches(hay, hayNoSpace, token));
}
