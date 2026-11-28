import { Minus, Plus, Printer, Save, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BillItem, PastBill, PaymentMethod, Product } from '../types.ts';
import {
  formatCurrency,
  getCurrentStock,
  getNextBillNo,
  getStockStatus,
  getTodayDateString,
} from '../utils/format.ts';

interface PosBillingViewProps {
  products: Product[];
  pastBills: PastBill[];
  saving: boolean;
  onSaveBill: (bill: PastBill, printAfter: boolean) => Promise<void>;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  'নগদ (Cash)',
  'বিকাশ (bKash)',
  'নগদ (Nagad)',
  'রকেট (Rocket)',
  'কার্ড / ব্যাংক',
];

export function PosBillingView({
  products,
  pastBills,
  saving,
  onSaveBill,
}: PosBillingViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('সব');
  const [cart, setCart] = useState<BillItem[]>([]);

  const [billNo, setBillNo] = useState(() => getNextBillNo(pastBills));
  const [date, setDate] = useState(() => getTodayDateString());
  const [customer, setCustomer] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string>('নগদ (Cash)');
  const [amountPaidInput, setAmountPaidInput] = useState<string>('');
  const [remarks, setRemarks] = useState('');

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [customQty, setCustomQty] = useState('1');
  const [customUnit, setCustomUnit] = useState('পিস');
  const [formError, setFormError] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['সব']);
    for (const p of products) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = selectedCategory === 'সব' || p.category === selectedCategory;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, search, selectedCategory]);

  const grandTotal = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.total || 0), 0),
    [cart]
  );

  const parsedPaid =
    amountPaidInput.trim() === ''
      ? grandTotal
      : Math.max(0, Math.min(grandTotal, Number(amountPaidInput) || 0));
  const dueAmount = Math.max(0, grandTotal - parsedPaid);
  const billStatus =
    dueAmount <= 0 ? 'পরিশোধিত' : parsedPaid > 0 ? 'আংশিক বকেয়া' : 'সম্পূর্ণ বকেয়া';

  function addProductToCart(product: Product) {
    setFormError(null);
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id);
      if (idx >= 0) {
        const next = [...prev];
        const qty = next[idx].qty + 1;
        next[idx] = {
          ...next[idx],
          qty,
          total: qty * next[idx].price,
        };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          qty: 1,
          unit: product.unit,
          total: product.price,
        },
      ];
    });
  }

  function handleAddCustomItem(e: React.FormEvent) {
    e.preventDefault();
    const name = customName.trim();
    const price = Number(customPrice);
    const qty = Number(customQty) || 1;
    if (!name || !Number.isFinite(price) || price < 0) {
      setFormError('কাস্টম আইটেমের নাম ও সঠিক দাম লিখুন।');
      return;
    }
    setFormError(null);
    setCart((prev) => [
      ...prev,
      {
        name,
        price,
        qty,
        unit: customUnit.trim() || 'পিস',
        total: price * qty,
      },
    ]);
    setCustomName('');
    setCustomPrice('');
    setCustomQty('1');
    setShowCustomForm(false);
  }

  function updateItemQty(idx: number, nextQty: number) {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((_, i) => i !== idx));
      return;
    }
    setCart((prev) =>
      prev.map((item, i) =>
        i === idx
          ? { ...item, qty: nextQty, total: Number((nextQty * item.price).toFixed(2)) }
          : item
      )
    );
  }

  function updateItemPrice(idx: number, nextPrice: number) {
    const safePrice = Math.max(0, nextPrice);
    setCart((prev) =>
      prev.map((item, i) =>
        i === idx
          ? { ...item, price: safePrice, total: Number((item.qty * safePrice).toFixed(2)) }
          : item
      )
    );
  }

  async function handleSubmit(printAfter: boolean) {
    if (cart.length === 0) {
      setFormError('বিল সংরক্ষণ করতে অন্তত একটি পণ্য বা সেলাই আইটেম যোগ করুন।');
      return;
    }
    setFormError(null);

    const itemsSummary = cart
      .map((i) => `${i.name} (${i.qty} ${i.unit})`)
      .join(', ');

    const newBill: PastBill = {
      billNo: billNo.trim() || getNextBillNo(pastBills),
      date: date.trim() || getTodayDateString(),
      customer: customer.trim() || 'সাধারণ ক্রেতা',
      phone: phone.trim() || '-',
      itemsSummary,
      items: cart,
      grandTotal,
      amountPaid: parsedPaid,
      dueAmount,
      paymentMethod,
      status: billStatus,
      remarks: remarks.trim() || '-',
    };

    await onSaveBill(newBill, printAfter);

    const nextBills = [newBill, ...pastBills];
    setCart([]);
    setCustomer('');
    setPhone('');
    setAmountPaidInput('');
    setRemarks('');
    setBillNo(getNextBillNo(nextBills));
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Catalog Picker */}
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="পণ্য বা সেলাই কাজের নাম খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowCustomForm((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              কাস্টম আইটেম
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {showCustomForm && (
            <form
              onSubmit={handleAddCustomItem}
              className="p-3 bg-slate-50 border border-slate-200 rounded-md grid grid-cols-2 sm:grid-cols-12 gap-2 items-end"
            >
              <div className="col-span-2 sm:col-span-5">
                <label className="block text-xs text-slate-600 mb-1">আইটেমের নাম</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="যেমন: জুব্বা সেলাই"
                  className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div className="col-span-1 sm:col-span-2">
                <label className="block text-xs text-slate-600 mb-1">দাম (৳)</label>
                <input
                  type="number"
                  min="0"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  placeholder="700"
                  className="w-full px-2.5 py-1.5 text-sm font-mono-tabular bg-white border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div className="col-span-1 sm:col-span-2">
                <label className="block text-xs text-slate-600 mb-1">পরিমাণ</label>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={customQty}
                  onChange={(e) => setCustomQty(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono-tabular bg-white border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div className="col-span-2 sm:col-span-3 flex gap-2">
                <input
                  type="text"
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value)}
                  placeholder="পিস"
                  aria-label="একক"
                  className="w-16 px-2 py-1.5 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
                <button
                  type="submit"
                  className="flex-1 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded cursor-pointer whitespace-nowrap"
                >
                  যোগ করুন
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
          {filteredProducts.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              এই ফিল্টারে কোনো পণ্য পাওয়া যায়নি।
            </div>
          ) : (
            filteredProducts.map((product) => {
              const currentStock = getCurrentStock(product);
              const stockStatus = getStockStatus(product);
              const inCart = cart.find((c) => c.productId === product.id);
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => addProductToCart(product)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {product.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-mono-tabular ${
                          stockStatus === 'স্টক শেষ'
                            ? 'text-red-600 font-semibold'
                            : stockStatus === 'কম স্টক'
                              ? 'text-amber-700 font-medium'
                              : 'text-slate-500'
                        }`}
                      >
                        স্টক: {currentStock} {product.unit}
                      </span>
                      {inCart && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-teal-700 font-semibold font-mono-tabular">
                            বিলে আছে: {inCart.qty}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold font-mono-tabular text-slate-900">
                      {formatCurrency(product.price)} / {product.unit}
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-slate-100 text-slate-700 hover:bg-teal-700 hover:text-white transition-colors">
                      <Plus className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Right: Customer Bill Builder (কাস্টমার বিল) */}
      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">কাস্টমার বিল</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              বিল তৈরি হলে স্টক স্বয়ংক্রিয়ভাবে সমন্বয় হবে
            </p>
          </div>
          <span className="font-mono-tabular text-sm font-bold text-teal-800">
            {billNo}
          </span>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                ক্রেতার নাম
              </label>
              <input
                type="text"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="সাধারণ ক্রেতা"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                মোবাইল নম্বর
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XX-XXXXXX"
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                বিল নম্বর
              </label>
              <input
                type="text"
                value={billNo}
                onChange={(e) => setBillNo(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                তারিখ
              </label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          {/* Cart Items */}
          <div className="border border-slate-200 rounded-md overflow-hidden">
            {cart.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                বাম পাশের তালিকা থেকে পণ্য বা সেলাই কাজ নির্বাচন করুন।
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {cart.map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="p-3 flex items-center justify-between gap-2 text-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-slate-900 truncate">
                        {idx + 1}. {item.name}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-500">দর:</span>
                        <input
                          type="number"
                          min="0"
                          value={item.price}
                          onChange={(e) => updateItemPrice(idx, Number(e.target.value))}
                          aria-label={`${item.name} এর দাম`}
                          className="w-20 px-1.5 py-0.5 text-xs font-mono-tabular border border-slate-200 rounded bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
                        />
                        <span className="text-xs text-slate-500">/ {item.unit}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateItemQty(idx, item.qty - 1)}
                        aria-label="পরিমাণ কমান"
                        className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        min="0.1"
                        step="any"
                        value={item.qty}
                        onChange={(e) =>
                          updateItemQty(idx, Number(e.target.value) || 0)
                        }
                        aria-label="পরিমাণ"
                        className="w-12 py-1 text-center text-xs font-mono-tabular border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-600"
                      />
                      <button
                        type="button"
                        onClick={() => updateItemQty(idx, item.qty + 1)}
                        aria-label="পরিমাণ বাড়ান"
                        className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="w-20 text-right font-mono-tabular font-semibold text-slate-900 shrink-0">
                      {formatCurrency(item.total)}
                    </div>

                    <button
                      type="button"
                      onClick={() => updateItemQty(idx, 0)}
                      aria-label="আইটেম মুছুন"
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cart.length > 15 && (
            <p className="text-xs text-amber-700">
              সতর্কতা: কাস্টমার বিল শিটে প্রথম ১৫টি আইটেম লেখা হয়; পুরনো বিল শিটে সম্পূর্ণ তালিকা থাকবে।
            </p>
          )}

          {/* Payment Summary */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  পেমেন্ট মাধ্যম
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-600">
                    জমা (টাকা)
                  </label>
                  <button
                    type="button"
                    onClick={() => setAmountPaidInput(String(grandTotal))}
                    className="text-xs font-medium text-teal-700 hover:text-teal-800 cursor-pointer"
                  >
                    পূর্ণ জমা
                  </button>
                </div>
                <input
                  type="number"
                  min="0"
                  max={grandTotal}
                  value={amountPaidInput}
                  onChange={(e) => setAmountPaidInput(e.target.value)}
                  placeholder={String(grandTotal)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                মন্তব্য / ডেলিভারি নোট
              </label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="যেমন: শুক্রবার বিকেলে ডেলিভারি"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-md p-3.5 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>সর্বমোট বিল</span>
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>জমা</span>
                <span className="font-mono-tabular font-semibold text-emerald-700">
                  {formatCurrency(parsedPaid)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-slate-200 font-semibold">
                <span className={dueAmount > 0 ? 'text-red-700' : 'text-slate-900'}>
                  বকেয়া ({billStatus})
                </span>
                <span
                  className={`font-mono-tabular ${
                    dueAmount > 0 ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {formatCurrency(dueAmount)}
                </span>
              </div>
            </div>

            {formError && (
              <div className="text-xs text-red-700 font-medium">{formError}</div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmit(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ ও প্রিন্ট'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmit(false)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Save className="w-4 h-4" />
                শুধু সংরক্ষণ
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
