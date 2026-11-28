export type PaymentMethod =
  | 'নগদ (Cash)'
  | 'বিকাশ (bKash)'
  | 'নগদ (Nagad)'
  | 'রকেট (Rocket)'
  | 'কার্ড / ব্যাংক';

export type BillStatus = 'পরিশোধিত' | 'আংশিক বকেয়া' | 'সম্পূর্ণ বকেয়া';

export type StockStatus = 'পর্যাপ্ত' | 'কম স্টক' | 'স্টক শেষ';

export interface Product {
  id: number;
  sl: number;
  name: string;
  category: string;
  unit: string;
  price: number;
  openingStock: number;
  addedStock: number;
  soldQty: number;
}

export interface BillItem {
  productId?: number;
  name: string;
  price: number;
  qty: number;
  unit: string;
  total: number;
}

export interface PastBill {
  billNo: string;
  date: string;
  customer: string;
  phone: string;
  itemsSummary: string;
  items?: BillItem[];
  grandTotal: number;
  amountPaid: number;
  dueAmount: number;
  paymentMethod: string;
  status: string;
  remarks: string;
}

export interface MarketItem {
  id: number;
  name: string;
  qty: number;
  unit: string;
  rate: number;
  bought: boolean;
}

export interface ShopSettings {
  shopName: string;
  shopAddress: string;
  shopPhone: string;
  gasUrl: string;
  autoSync: boolean;
  lastSyncedAt: string | null;
}

export interface StoreData {
  products: Product[];
  pastBills: PastBill[];
  marketItems: MarketItem[];
  settings: ShopSettings;
}

export interface GasSyncResult {
  ok: boolean;
  message: string;
  lastSyncedAt?: string | null;
}
