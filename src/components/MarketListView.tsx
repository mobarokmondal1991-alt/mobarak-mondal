import { Check, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { MarketItem } from '../types.ts';
import { formatCurrency } from '../utils/format.ts';

interface MarketListViewProps {
  marketItems: MarketItem[];
  saving: boolean;
  onSaveMarketItems: (nextItems: MarketItem[]) => Promise<void>;
}

const UNITS = ['পিস', 'মিটার', 'গজ', 'সেট', 'ডজন', 'কেজি'];

export function MarketListView({
  marketItems,
  saving,
  onSaveMarketItems,
}: MarketListViewProps) {
  const [filter, setFilter] = useState<'সব' | 'কেনা বাকি' | 'কেনা হয়েছে'>('সব');
  const [name, setName] = useState('');
  const [qty, setQty] = useState('1');
  const [unit, setUnit] = useState('পিস');
  const [rate, setRate] = useState('');

  const summary = useMemo(() => {
    let totalCost = 0;
    let remainingCost = 0;
    let boughtCount = 0;
    for (const item of marketItems) {
      const cost = Number(item.qty || 0) * Number(item.rate || 0);
      totalCost += cost;
      if (item.bought) {
        boughtCount += 1;
      } else {
        remainingCost += cost;
      }
    }
    return {
      totalCount: marketItems.length,
      boughtCount,
      remainingCount: marketItems.length - boughtCount,
      totalCost,
      remainingCost,
    };
  }, [marketItems]);

  const filteredItems = useMemo(() => {
    return marketItems.filter((m) => {
      if (filter === 'কেনা বাকি') return !m.bought;
      if (filter === 'কেনা হয়েছে') return m.bought;
      return true;
    });
  }, [marketItems, filter]);

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;

    const nextId =
      marketItems.reduce((max, m) => Math.max(max, m.id), 1000) + 1;
    const nextItem: MarketItem = {
      id: nextId,
      name: cleanName,
      qty: Math.max(0.1, Number(qty) || 1),
      unit: unit.trim() || 'পিস',
      rate: Math.max(0, Number(rate) || 0),
      bought: false,
    };

    await onSaveMarketItems([nextItem, ...marketItems]);
    setName('');
    setQty('1');
    setRate('');
  }

  async function toggleBought(id: number) {
    const next = marketItems.map((m) =>
      m.id === id ? { ...m, bought: !m.bought } : m
    );
    await onSaveMarketItems(next);
  }

  async function updateField(
    id: number,
    field: 'qty' | 'rate',
    value: number
  ) {
    const next = marketItems.map((m) =>
      m.id === id ? { ...m, [field]: Math.max(0, value) } : m
    );
    await onSaveMarketItems(next);
  }

  async function handleDelete(id: number) {
    const next = marketItems.filter((m) => m.id !== id);
    await onSaveMarketItems(next);
  }

  async function clearBoughtItems() {
    const next = marketItems.filter((m) => !m.bought);
    await onSaveMarketItems(next);
  }

  return (
    <div className="space-y-4">
      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">কেনা বাকি আছে</div>
          <div className="mt-1.5 text-xl font-bold font-mono-tabular text-amber-700">
            {summary.remainingCount} টি আইটেম
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono-tabular">
            সম্ভাব্য খরচ: {formatCurrency(summary.remainingCost)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">কেনা সম্পন্ন</div>
          <div className="mt-1.5 text-xl font-bold font-mono-tabular text-emerald-700">
            {summary.boughtCount} টি আইটেম
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono-tabular">
            মোট তালিকায় {summary.totalCount} টি পণ্য
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">মোট আনুমানিক বাজেট</div>
          <div className="mt-1.5 text-xl font-bold font-mono-tabular text-slate-900">
            {formatCurrency(summary.totalCost)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            বাজারের লিস্ট শিট অনুযায়ী
          </div>
        </div>
      </div>

      {/* Add Market Item Form */}
      <form
        onSubmit={handleAddItem}
        className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
      >
        <div className="sm:col-span-5">
          <label className="block text-xs font-medium text-slate-700 mb-1">
            পণ্যের নাম (যা বাজার থেকে কিনতে হবে)
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="যেমন: অরবিন্দ কাপড়, কোটস সুতা, বোতাম"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-700 mb-1">
            পরিমাণ
          </label>
          <input
            type="number"
            min="0.1"
            step="any"
            required
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <div className="sm:col-span-1">
          <label className="block text-xs font-medium text-slate-700 mb-1">
            একক
          </label>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full px-2 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-700 mb-1">
            আনুমানিক দর (৳)
          </label>
          <input
            type="number"
            min="0"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            লিস্টে যোগ
          </button>
        </div>
      </form>

      {/* Market List Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            {(['সব', 'কেনা বাকি', 'কেনা হয়েছে'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {summary.boughtCount > 0 && (
            <button
              type="button"
              onClick={clearBoughtItems}
              className="text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer"
            >
              কেনা আইটেমগুলো মুছুন ({summary.boughtCount})
            </button>
          )}
        </div>

        {filteredItems.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            বাজারের লিস্টে কোনো আইটেম নেই।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                  <th className="py-3 px-4 font-semibold w-14">ক্রমিক</th>
                  <th className="py-3 px-4 font-semibold">কেনা হয়েছে?</th>
                  <th className="py-3 px-4 font-semibold">পণ্যের নাম</th>
                  <th className="py-3 px-4 font-semibold text-right">পরিমাণ</th>
                  <th className="py-3 px-4 font-semibold">একক</th>
                  <th className="py-3 px-4 font-semibold text-right">আনুমানিক দর</th>
                  <th className="py-3 px-4 font-semibold text-right">মোট খরচ</th>
                  <th className="py-3 px-4 font-semibold text-right">মুছুন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item, idx) => {
                  const total = Number(item.qty || 0) * Number(item.rate || 0);
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        item.bought ? 'bg-slate-50/60' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-mono-tabular text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => toggleBought(item.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap ${
                            item.bought
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {item.bought && <Check className="w-3.5 h-3.5" />}
                          {item.bought ? 'হ্যাঁ (কেনা হয়েছে)' : 'না (বাকি)'}
                        </button>
                      </td>
                      <td
                        className={`py-3 px-4 font-medium ${
                          item.bought
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {item.name}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          min="0.1"
                          step="any"
                          defaultValue={item.qty}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val > 0 && val !== item.qty) {
                              updateField(item.id, 'qty', val);
                            }
                          }}
                          aria-label={`${item.name} পরিমাণ`}
                          className="w-16 px-2 py-1 text-right text-xs font-mono-tabular border border-slate-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
                        />
                      </td>
                      <td className="py-3 px-4 text-slate-600">{item.unit}</td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          min="0"
                          defaultValue={item.rate}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val >= 0 && val !== item.rate) {
                              updateField(item.id, 'rate', val);
                            }
                          }}
                          aria-label={`${item.name} দর`}
                          className="w-24 px-2 py-1 text-right text-xs font-mono-tabular border border-slate-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
                        />
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                        {formatCurrency(total)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          aria-label={`${item.name} মুছুন`}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
