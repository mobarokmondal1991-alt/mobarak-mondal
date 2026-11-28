import { ArrowRight, Printer, ShoppingBag } from 'lucide-react';
import type { PastBill, Product } from '../types.ts';
import {
  formatCurrency,
  getCurrentStock,
  getStockStatus,
} from '../utils/format.ts';

interface DashboardViewProps {
  products: Product[];
  pastBills: PastBill[];
  onNavigate: (tab: 'pos' | 'bills' | 'stock' | 'market') => void;
  onPrintBill: (bill: PastBill) => void;
  onCollectDue: (bill: PastBill) => void;
  onAddToMarketList: (product: Product) => void;
}

export function DashboardView({
  products,
  pastBills,
  onNavigate,
  onPrintBill,
  onCollectDue,
  onAddToMarketList,
}: DashboardViewProps) {
  const totalSales = pastBills.reduce((acc, b) => acc + Number(b.grandTotal || 0), 0);
  const totalCollected = pastBills.reduce((acc, b) => acc + Number(b.amountPaid || 0), 0);
  const totalDue = pastBills.reduce((acc, b) => acc + Number(b.dueAmount || 0), 0);

  const dueBillsCount = pastBills.filter((b) => b.dueAmount > 0).length;
  const lowStockProducts = products.filter((p) => {
    const status = getStockStatus(p);
    return status === 'কম স্টক' || status === 'স্টক শেষ';
  });

  const recentBills = pastBills.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* 4-Column Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">মোট বিক্রি</div>
          <div className="mt-2 text-2xl font-bold font-mono-tabular text-slate-900">
            {formatCurrency(totalSales)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 font-mono-tabular">
            মোট {pastBills.length} টি বিল
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">মোট নগদ/অনলাইন আদায়</div>
          <div className="mt-2 text-2xl font-bold font-mono-tabular text-emerald-700">
            {formatCurrency(totalCollected)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 font-mono-tabular">
            {totalSales > 0
              ? `আদায়ের হার ${Math.round((totalCollected / totalSales) * 100)}%`
              : 'কোনো বিক্রি নেই'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">মোট বকেয়া পাওনা</div>
          <div
            className={`mt-2 text-2xl font-bold font-mono-tabular ${
              totalDue > 0 ? 'text-red-600' : 'text-slate-900'
            }`}
          >
            {formatCurrency(totalDue)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 font-mono-tabular">
            {dueBillsCount} জন ক্রেতার কাছে বাকি
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">স্টক সতর্কতা</div>
          <div
            className={`mt-2 text-2xl font-bold font-mono-tabular ${
              lowStockProducts.length > 0 ? 'text-amber-600' : 'text-slate-900'
            }`}
          >
            {lowStockProducts.length} টি পণ্য
          </div>
          <div className="mt-1.5 text-xs text-slate-500 font-mono-tabular">
            মোট {products.length} টি নিবন্ধিত পণ্য
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Bills */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">সাম্প্রতিক বিল</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                পুরনো বিল খাতা · সর্বশেষ লেনদেন
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('bills')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              সব বিল দেখুন
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentBills.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">এখনো কোনো বিল তৈরি করা হয়নি।</p>
              <button
                type="button"
                onClick={() => onNavigate('pos')}
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-md cursor-pointer"
              >
                প্রথম বিল তৈরি করুন
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                    <th className="py-2.5 px-4 font-semibold">বিল নং</th>
                    <th className="py-2.5 px-4 font-semibold">ক্রেতা ও তারিখ</th>
                    <th className="py-2.5 px-4 font-semibold text-right">মোট</th>
                    <th className="py-2.5 px-4 font-semibold text-right">বকেয়া</th>
                    <th className="py-2.5 px-4 font-semibold">অবস্থা</th>
                    <th className="py-2.5 px-4 font-semibold text-right">কাজ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentBills.map((bill) => (
                    <tr
                      key={bill.billNo}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                        {bill.billNo}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 truncate max-w-[160px]">
                          {bill.customer}
                        </div>
                        <div className="text-xs text-slate-500 font-mono-tabular">
                          {bill.date} · {bill.phone}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-900 whitespace-nowrap">
                        {formatCurrency(bill.grandTotal)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono-tabular whitespace-nowrap ${
                          bill.dueAmount > 0
                            ? 'text-red-600 font-semibold'
                            : 'text-slate-500'
                        }`}
                      >
                        {formatCurrency(bill.dueAmount)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs font-semibold">
                        <span
                          className={
                            bill.dueAmount <= 0
                              ? 'text-emerald-700'
                              : bill.amountPaid > 0
                                ? 'text-amber-700'
                                : 'text-red-700'
                          }
                        >
                          {bill.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {bill.dueAmount > 0 && (
                            <button
                              type="button"
                              onClick={() => onCollectDue(bill)}
                              className="text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
                            >
                              আদায়
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onPrintBill(bill)}
                            title="প্রিন্ট করুন"
                            aria-label={`${bill.billNo} প্রিন্ট করুন`}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Low Stock Alert Panel */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                কম স্টক ও শেষ হওয়া পণ্য
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                স্টক ৫ বা তার কম হলে বাজারের তালিকায় যোগ করুন
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('stock')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              সব স্টক
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-600">
              সব পণ্যের স্টক বর্তমানে পর্যাপ্ত আছে।
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {lowStockProducts.map((product) => {
                const current = getCurrentStock(product);
                const status = getStockStatus(product);
                return (
                  <div
                    key={product.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">
                        {product.name}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                        <span>{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold font-mono-tabular ${
                            status === 'স্টক শেষ' ? 'text-red-600' : 'text-amber-700'
                          }`}
                        >
                          {status} ({current} {product.unit})
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToMarketList(product)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      বাজারে যোগ
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
