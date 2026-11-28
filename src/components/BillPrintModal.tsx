import { Printer, X } from 'lucide-react';
import type { PastBill, ShopSettings } from '../types.ts';
import { formatCurrency } from '../utils/format.ts';

interface BillPrintModalProps {
  bill: PastBill | null;
  settings: ShopSettings;
  onClose: () => void;
}

export function BillPrintModal({
  bill,
  settings,
  onClose,
}: BillPrintModalProps) {
  if (!bill) return null;

  const items = bill.items && bill.items.length > 0 ? bill.items : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bill-print-title"
    >
      <div className="bg-white border border-slate-200 rounded-lg w-full max-w-2xl shadow-lg overflow-hidden print-sheet">
        <div className="no-print flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h2 id="bill-print-title" className="text-base font-semibold text-slate-900">
            কাস্টমার বিল প্রিভিউ — {bill.billNo}
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              প্রিন্ট করুন
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded-md transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6 bg-white text-slate-900">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                {settings.shopName}
              </h3>
              {settings.shopAddress && (
                <p className="text-sm text-slate-600 mt-1">{settings.shopAddress}</p>
              )}
              {settings.shopPhone && (
                <p className="text-sm text-slate-600 font-mono-tabular">
                  মোবাইল: {settings.shopPhone}
                </p>
              )}
            </div>
            <div className="sm:text-right space-y-1">
              <div className="text-xs font-medium text-slate-500">কাস্টমার বিল / ইনভয়েস</div>
              <div className="text-lg font-bold font-mono-tabular text-teal-800">
                {bill.billNo}
              </div>
              <div className="text-xs text-slate-600 font-mono-tabular">
                তারিখ: {bill.date}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm border-b border-slate-200 pb-4">
            <div>
              <span className="text-slate-500 block text-xs">ক্রেতার নাম</span>
              <span className="font-semibold text-slate-900">{bill.customer}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-xs">মোবাইল নম্বর</span>
              <span className="font-mono-tabular text-slate-900">{bill.phone}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-xs">পেমেন্ট মাধ্যম ও অবস্থা</span>
              <span className="text-slate-900">
                {bill.paymentMethod} ·{' '}
                <span
                  className={
                    bill.dueAmount <= 0
                      ? 'text-emerald-700 font-semibold'
                      : bill.amountPaid > 0
                        ? 'text-amber-700 font-semibold'
                        : 'text-red-700 font-semibold'
                  }
                >
                  {bill.status}
                </span>
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-300 text-slate-600 text-xs">
                  <th className="py-2.5 px-2 text-left font-semibold w-12">ক্রমিক</th>
                  <th className="py-2.5 px-2 text-left font-semibold">পণ্যের বিবরণ</th>
                  <th className="py-2.5 px-2 text-right font-semibold">দাম</th>
                  <th className="py-2.5 px-2 text-right font-semibold">পরিমাণ</th>
                  <th className="py-2.5 px-2 text-left font-semibold">একক</th>
                  <th className="py-2.5 px-2 text-right font-semibold">মোট</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items ? (
                  items.map((item, idx) => (
                    <tr key={`${item.name}-${idx}`}>
                      <td className="py-2.5 px-2 font-mono-tabular text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-2 font-medium text-slate-900">
                        {item.name}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono-tabular text-slate-700">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono-tabular text-slate-900">
                        {item.qty}
                      </td>
                      <td className="py-2.5 px-2 text-slate-600">{item.unit}</td>
                      <td className="py-2.5 px-2 text-right font-mono-tabular font-semibold text-slate-900">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-3 px-2 font-mono-tabular text-slate-500">1</td>
                    <td className="py-3 px-2 text-slate-900" colSpan={4}>
                      {bill.itemsSummary || 'বিবরণ সংরক্ষিত নেই'}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-tabular font-semibold text-slate-900">
                      {formatCurrency(bill.grandTotal)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-6 pt-4 border-t border-slate-300">
            <div className="text-xs text-slate-600 space-y-1 max-w-xs">
              <div className="font-semibold text-slate-700">মন্তব্য / নোট:</div>
              <p>{bill.remarks || '-'}</p>
            </div>

            <div className="w-full sm:w-64 space-y-2 text-sm">
              <div className="flex justify-between text-slate-700">
                <span>সর্বমোট বিল</span>
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {formatCurrency(bill.grandTotal)}
                </span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>জমা (পরিশোধিত)</span>
                <span className="font-mono-tabular font-semibold">
                  {formatCurrency(bill.amountPaid)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-base font-bold">
                <span className={bill.dueAmount > 0 ? 'text-red-700' : 'text-slate-900'}>
                  বকেয়া
                </span>
                <span
                  className={`font-mono-tabular ${
                    bill.dueAmount > 0 ? 'text-red-700' : 'text-slate-900'
                  }`}
                >
                  {formatCurrency(bill.dueAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-8 flex items-end justify-between text-xs text-slate-500">
            <div>ক্রেতার স্বাক্ষর</div>
            <div className="text-center">ধন্যবাদ! আবার আসবেন।</div>
            <div>দোকানদারের স্বাক্ষর</div>
          </div>
        </div>
      </div>
    </div>
  );
}
