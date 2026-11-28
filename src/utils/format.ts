import type { PastBill, Product, StockStatus } from '../types.ts';

export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `৳ ${safe.toLocaleString('en-US', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getCurrentStock(product: Product): number {
  const open = Number(product.openingStock ?? 20);
  const added = Number(product.addedStock || 0);
  const sold = Number(product.soldQty || 0);
  return Math.max(0, open + added - sold);
}

export function getStockStatus(product: Product): StockStatus {
  const curr = getCurrentStock(product);
  if (curr <= 0) return 'স্টক শেষ';
  if (curr <= 5) return 'কম স্টক';
  return 'পর্যাপ্ত';
}

export function getTodayDateString(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function getNextBillNo(pastBills: PastBill[]): string {
  let maxNum = 1000;
  for (const b of pastBills) {
    const match = String(b.billNo).match(/^CT-(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }
  return `CT-${maxNum + 1}`;
}

export function formatSyncTimestamp(iso: string | null): string {
  if (!iso) return 'কখনো সিঙ্ক হয়নি';
  try {
    const d = new Date(iso);
    return d.toLocaleString('bn-BD', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}
