import { Download, Printer, Search, Wallet, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { PastBill, PaymentMethod } from '../types.ts';
import { formatCurrency } from '../utils/format.ts';

interface PastBillsViewProps {
  pastBills: PastBill[];
  saving: boolean;
  initialCollectBill?: PastBill | null;
  onClearInitialCollect?: () => void;
  onUpdateBill: (updated: PastBill) => Promise<void>;
  onPrintBill: (bill: PastBill) => void;
}

const STATUS_FILTERS = ['সব বিল', 'পরিশোধিত', 'আংশিক বকেয়া', 'সম্পূর্ণ বকেয়া'] as const;

const PAYMENT_METHODS: PaymentMethod[] = [
  'নগদ (Cash)',
  'বিকাশ (bKash)',
  'নগদ (Nagad)',
  'রকেট (Rocket)',
  'কার্ড / ব্যাংক',
];

export function PastBillsView({
  pastBills,
  saving,
  initialCollectBill,
  onClearInitialCollect,
  onUpdateBill,
  onPrintBill,
}: PastBillsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] =
    useState<(typeof STATUS_FILTERS)[number]>('সব বিল');

  const [collectTarget, setCollectTarget] = useState<PastBill | null>(
    initialCollectBill ?? null
  );
  const [collectInput, setCollectInput] = useState<string>('');
  const [collectMethod, setCollectMethod] = useState<string>('নগদ (Cash)');
  const [collectRemark, setCollectRemark] = useState<string>('');

  const activeTarget = initialCollectBill ?? collectTarget;

  function openCollectModal(bill: PastBill) {
    setCollectTarget(bill);
    setCollectInput(String(bill.dueAmount));
    setCollectMethod(bill.paymentMethod || 'নগদ (Cash)');
    setCollectRemark(bill.remarks && bill.remarks !== '-' ? bill.remarks : '');
  }

  function closeCollectModal() {
    setCollectTarget(null);
    onClearInitialCollect?.();
  }

  const filteredBills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pastBills.filter((b) => {
      const statusOk = statusFilter === 'সব বিল' || b.status === statusFilter;
      const qOk =
        !q ||
        b.billNo.toLowerCase().includes(q) ||
        b.customer.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.itemsSummary.toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [pastBills, search, statusFilter]);

  const summary = useMemo(() => {
    return filteredBills.reduce(
      (acc, b) => ({
        total: acc.total + Number(b.grandTotal || 0),
        paid: acc.paid + Number(b.amountPaid || 0),
        due: acc.due + Number(b.dueAmount || 0),
      }),
      { total: 0, paid: 0, due: 0 }
    );
  }, [filteredBills]);

  async function handleCollectSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTarget) return;
    const payNow = Math.max(
      0,
      Math.min(activeTarget.dueAmount, Number(collectInput) || 0)
    );
    const nextPaid = activeTarget.amountPaid + payNow;
    const nextDue = Math.max(0, activeTarget.grandTotal - nextPaid);
    const nextStatus =
      nextDue <= 0
        ? 'পরিশোধিত'
        : nextPaid > 0
          ? 'আংশিক বকেয়া'
          : 'সম্পূর্ণ বকেয়া';

    await onUpdateBill({
      ...activeTarget,
      amountPaid: nextPaid,
      dueAmount: nextDue,
      paymentMethod: collectMethod,
      status: nextStatus,
      remarks: collectRemark.trim() || '-',
    });
    closeCollectModal();
  }

  function exportCsv() {
    const headers = [
      'বিল নং',
      'তারিখ',
      'ক্রেতা',
      'মোবাইল',
      'বিবরণ',
      'মোট বিল',
      'জমা',
      'বকেয়া',
      'পেমেন্ট মাধ্যম',
      'অবস্থা',
      'মন্তব্য',
    ];
    const rows = filteredBills.map((b) => [
      b.billNo,
      b.date,
      b.customer,
      b.phone,
      b.itemsSummary,
      b.grandTotal,
      b.amountPaid,
      b.dueAmount,
      b.paymentMethod,
      b.status,
      b.remarks,
    ]);
    const csv = [headers, ...rows]
      .map((r) =>
        r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `purono-bill-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="বিল নং (CT-...), ক্রেতা বা মোবাইল নম্বর দিয়ে খুঁজুন..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto">
            {STATUS_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          CSV ডাউনলোড
        </button>
      </div>

      {/* Filtered totals summary line */}
      <div className="bg-white border border-slate-200 rounded-lg px-5 py-3 flex flex-wrap items-center justify-between gap-4 text-sm">
        <div className="text-slate-600 font-mono-tabular">
          প্রদর্শিত বিল: <span className="font-semibold text-slate-900">{filteredBills.length} টি</span>
        </div>
        <div className="flex flex-wrap items-center gap-6 font-mono-tabular">
          <span className="text-slate-600">
            মোট: <strong className="text-slate-900">{formatCurrency(summary.total)}</strong>
          </span>
          <span className="text-slate-600">
            আদায়: <strong className="text-emerald-700">{formatCurrency(summary.paid)}</strong>
          </span>
          <span className="text-slate-600">
            বকেয়া:{' '}
            <strong className={summary.due > 0 ? 'text-red-600' : 'text-slate-900'}>
              {formatCurrency(summary.due)}
            </strong>
          </span>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {filteredBills.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            কোনো বিল পাওয়া যায়নি।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                  <th className="py-3 px-4 font-semibold">বিল নং</th>
                  <th className="py-3 px-4 font-semibold">তারিখ</th>
                  <th className="py-3 px-4 font-semibold">ক্রেতা ও মোবাইল</th>
                  <th className="py-3 px-4 font-semibold">পণ্যের বিবরণ</th>
                  <th className="py-3 px-4 font-semibold text-right">মোট বিল</th>
                  <th className="py-3 px-4 font-semibold text-right">জমা</th>
                  <th className="py-3 px-4 font-semibold text-right">বকেয়া</th>
                  <th className="py-3 px-4 font-semibold">অবস্থা</th>
                  <th className="py-3 px-4 font-semibold text-right">কাজ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBills.map((bill) => (
                  <tr
                    key={bill.billNo}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                      {bill.billNo}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-slate-600 whitespace-nowrap">
                      {bill.date}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{bill.customer}</div>
                      <div className="text-xs text-slate-500 font-mono-tabular">
                        {bill.phone}
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="text-slate-700 truncate" title={bill.itemsSummary}>
                        {bill.itemsSummary || '-'}
                      </div>
                      {bill.remarks && bill.remarks !== '-' && (
                        <div className="text-xs text-slate-400 truncate">
                          নোট: {bill.remarks}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular font-medium text-slate-900 whitespace-nowrap">
                      {formatCurrency(bill.grandTotal)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-emerald-700 whitespace-nowrap">
                      {formatCurrency(bill.amountPaid)}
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
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div
                        className={`text-xs font-semibold ${
                          bill.dueAmount <= 0
                            ? 'text-emerald-700'
                            : bill.amountPaid > 0
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }`}
                      >
                        {bill.status}
                      </div>
                      <div className="text-xs text-slate-500">
                        {bill.paymentMethod}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {bill.dueAmount > 0 && (
                          <button
                            type="button"
                            onClick={() => openCollectModal(bill)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded transition-colors cursor-pointer"
                          >
                            <Wallet className="w-3.5 h-3.5" />
                            বকেয়া আদায়
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onPrintBill(bill)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded transition-colors cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          প্রিন্ট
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

      {/* Due Collection Modal */}
      {activeTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="collect-due-title"
        >
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-md shadow-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
              <h3 id="collect-due-title" className="text-base font-semibold text-slate-900">
                বকেয়া আদায় — {activeTarget.billNo}
              </h3>
              <button
                type="button"
                onClick={closeCollectModal}
                aria-label="বন্ধ করুন"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCollectSubmit} className="p-5 space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-md p-3.5 text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600">ক্রেতা</span>
                  <span className="font-semibold text-slate-900">
                    {activeTarget.customer}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">সর্বমোট বিল</span>
                  <span className="font-mono-tabular text-slate-900">
                    {formatCurrency(activeTarget.grandTotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">পূর্বের জমা</span>
                  <span className="font-mono-tabular text-emerald-700">
                    {formatCurrency(activeTarget.amountPaid)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200 font-semibold">
                  <span className="text-red-700">বর্তমান বকেয়া</span>
                  <span className="font-mono-tabular text-red-700">
                    {formatCurrency(activeTarget.dueAmount)}
                  </span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-700">
                    আজকের আদায় (টাকা)
                  </label>
                  <button
                    type="button"
                    onClick={() => setCollectInput(String(activeTarget.dueAmount))}
                    className="text-xs font-medium text-teal-700 hover:text-teal-800 cursor-pointer"
                  >
                    সম্পূর্ণ বকেয়া
                  </button>
                </div>
                <input
                  type="number"
                  min="1"
                  max={activeTarget.dueAmount}
                  required
                  value={collectInput || String(activeTarget.dueAmount)}
                  onChange={(e) => setCollectInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  পেমেন্ট মাধ্যম
                </label>
                <select
                  value={collectMethod}
                  onChange={(e) => setCollectMethod(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  মন্তব্য
                </label>
                <input
                  type="text"
                  value={collectRemark}
                  onChange={(e) => setCollectRemark(e.target.value)}
                  placeholder="বকেয়া আদায়ের নোট লিখুন"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeCollectModal}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-md cursor-pointer"
                >
                  {saving ? 'সংরক্ষণ হচ্ছে...' : 'আদায় সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
