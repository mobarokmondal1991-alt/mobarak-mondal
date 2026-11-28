import { Edit2, PackagePlus, Plus, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Product } from '../types.ts';
import {
  formatCurrency,
  getCurrentStock,
  getStockStatus,
} from '../utils/format.ts';

interface ProductsStockViewProps {
  products: Product[];
  saving: boolean;
  onSaveProducts: (nextProducts: Product[]) => Promise<void>;
}

const STOCK_FILTERS = ['সব স্টক', 'পর্যাপ্ত', 'কম স্টক', 'স্টক শেষ'] as const;
const DEFAULT_CATEGORIES = ['টেলার্স', 'কাপড়', 'রেডিমেড', 'আনুষঙ্গিক'];
const DEFAULT_UNITS = ['পিস', 'মিটার', 'গজ', 'সেট', 'ডজন'];

export function ProductsStockView({
  products,
  saving,
  onSaveProducts,
}: ProductsStockViewProps) {
  const [viewMode, setViewMode] = useState<'catalog' | 'stock'>('stock');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('সব');
  const [stockFilter, setStockFilter] =
    useState<(typeof STOCK_FILTERS)[number]>('সব স্টক');

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('টেলার্স');
  const [formUnit, setFormUnit] = useState('পিস');
  const [formPrice, setFormPrice] = useState('0');
  const [formOpeningStock, setFormOpeningStock] = useState('20');
  const [formAddedStock, setFormAddedStock] = useState('0');
  const [formSoldQty, setFormSoldQty] = useState('0');

  const [addStockTarget, setAddStockTarget] = useState<Product | null>(null);
  const [addStockQty, setAddStockQty] = useState('10');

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
      const catOk = categoryFilter === 'সব' || p.category === categoryFilter;
      const st = getStockStatus(p);
      const stOk = stockFilter === 'সব স্টক' || st === stockFilter;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && stOk && qOk;
    });
  }, [products, search, categoryFilter, stockFilter]);

  function openNewModal() {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('টেলার্স');
    setFormUnit('পিস');
    setFormPrice('');
    setFormOpeningStock('20');
    setFormAddedStock('0');
    setFormSoldQty('0');
    setEditModalOpen(true);
  }

  function openEditModal(product: Product) {
    setEditingProduct(product);
    setFormName(product.name);
    setFormCategory(product.category || 'টেলার্স');
    setFormUnit(product.unit || 'পিস');
    setFormPrice(String(product.price));
    setFormOpeningStock(String(product.openingStock ?? 20));
    setFormAddedStock(String(product.addedStock || 0));
    setFormSoldQty(String(product.soldQty || 0));
    setEditModalOpen(true);
  }

  async function handleProductSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = formName.trim();
    if (!cleanName) return;

    const payload: Product = {
      id: editingProduct
        ? editingProduct.id
        : products.reduce((max, p) => Math.max(max, p.id), 0) + 1,
      sl: editingProduct ? editingProduct.sl : products.length + 1,
      name: cleanName,
      category: formCategory.trim() || 'টেলার্স',
      unit: formUnit.trim() || 'পিস',
      price: Math.max(0, Number(formPrice) || 0),
      openingStock: Math.max(0, Number(formOpeningStock) || 0),
      addedStock: Math.max(0, Number(formAddedStock) || 0),
      soldQty: Math.max(0, Number(formSoldQty) || 0),
    };

    const next = editingProduct
      ? products.map((p) => (p.id === editingProduct.id ? payload : p))
      : [...products, payload];

    await onSaveProducts(next);
    setEditModalOpen(false);
  }

  async function handleDeleteProduct(product: Product) {
    const next = products
      .filter((p) => p.id !== product.id)
      .map((p, idx) => ({ ...p, sl: idx + 1 }));
    await onSaveProducts(next);
  }

  async function handleQuickAddStock(e: React.FormEvent) {
    e.preventDefault();
    if (!addStockTarget) return;
    const qty = Math.max(0, Number(addStockQty) || 0);
    if (qty <= 0) return;

    const next = products.map((p) =>
      p.id === addStockTarget.id
        ? { ...p, addedStock: (p.addedStock || 0) + qty }
        : p
    );
    await onSaveProducts(next);
    setAddStockTarget(null);
  }

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md w-fit">
            <button
              type="button"
              onClick={() => setViewMode('stock')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'stock'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              স্টক ব্যবস্থাপনা
            </button>
            <button
              type="button"
              onClick={() => setViewMode('catalog')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'catalog'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              পণ্যের তালিকা ও দাম
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 justify-end">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="পণ্য বা বিভাগ খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
              />
            </div>

            <button
              type="button"
              onClick={openNewModal}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              নতুন পণ্য যোগ
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto">
            {STOCK_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStockFilter(st)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stockFilter === st
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Data Grid */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm text-slate-500">কোনো পণ্য পাওয়া যায়নি।</p>
            <button
              type="button"
              onClick={openNewModal}
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md cursor-pointer"
            >
              নতুন পণ্য যোগ করুন
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                  <th className="py-3 px-4 font-semibold w-14">ক্রমিক</th>
                  <th className="py-3 px-4 font-semibold">পণ্যের নাম</th>
                  <th className="py-3 px-4 font-semibold">বিভাগ</th>
                  <th className="py-3 px-4 font-semibold">একক</th>
                  {viewMode === 'catalog' && (
                    <th className="py-3 px-4 font-semibold text-right">
                      নির্ধারিত দাম
                    </th>
                  )}
                  <th className="py-3 px-4 font-semibold text-right">প্রারম্ভিক</th>
                  <th className="py-3 px-4 font-semibold text-right">নতুন যোগ</th>
                  <th className="py-3 px-4 font-semibold text-right">বিক্রিত</th>
                  <th className="py-3 px-4 font-semibold text-right">বর্তমান স্টক</th>
                  <th className="py-3 px-4 font-semibold">অবস্থা</th>
                  <th className="py-3 px-4 font-semibold text-right">কাজ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product, idx) => {
                  const current = getCurrentStock(product);
                  const status = getStockStatus(product);
                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono-tabular text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">
                        {product.name}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {product.category}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {product.unit}
                      </td>
                      {viewMode === 'catalog' && (
                        <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                          {formatCurrency(product.price)}
                        </td>
                      )}
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-600">
                        {product.openingStock}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-teal-700">
                        +{product.addedStock}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-600">
                        {product.soldQty}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-bold text-slate-900">
                        {current}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs font-semibold">
                        <span
                          className={
                            status === 'পর্যাপ্ত'
                              ? 'text-emerald-700'
                              : status === 'কম স্টক'
                                ? 'text-amber-700'
                                : 'text-red-600'
                          }
                        >
                          {status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setAddStockTarget(product);
                              setAddStockQty('10');
                            }}
                            title="নতুন স্টক যোগ"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded transition-colors cursor-pointer"
                          >
                            <PackagePlus className="w-3.5 h-3.5" />
                            স্টক যোগ
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            aria-label={`${product.name} সম্পাদনা`}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            aria-label={`${product.name} মুছুন`}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add / Edit Product Modal */}
      {editModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-lg shadow-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
              <h3 id="product-modal-title" className="text-base font-semibold text-slate-900">
                {editingProduct ? 'পণ্য সম্পাদনা করুন' : 'নতুন পণ্য যোগ করুন'}
              </h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                aria-label="বন্ধ করুন"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  পণ্যের নাম
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="যেমন: পাঞ্জাবি সেলাই বা সুতি কাপড়"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    বিভাগ
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    {DEFAULT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    একক
                  </label>
                  <select
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    {DEFAULT_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    নির্ধারিত দাম (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    প্রারম্ভিক স্টক
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formOpeningStock}
                    onChange={(e) => setFormOpeningStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    নতুন যোগ
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formAddedStock}
                    onChange={(e) => setFormAddedStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    বিক্রিত পরিমাণ
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formSoldQty}
                    onChange={(e) => setFormSoldQty(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-md cursor-pointer"
                >
                  {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Add Stock Modal */}
      {addStockTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-stock-title"
        >
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-sm shadow-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
              <h3 id="quick-stock-title" className="text-base font-semibold text-slate-900">
                নতুন স্টক যোগ করুন
              </h3>
              <button
                type="button"
                onClick={() => setAddStockTarget(null)}
                aria-label="বন্ধ করুন"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleQuickAddStock} className="p-5 space-y-4">
              <div className="text-sm">
                <div className="font-semibold text-slate-900">{addStockTarget.name}</div>
                <div className="text-xs text-slate-500 mt-1 font-mono-tabular">
                  বর্তমান স্টক: {getCurrentStock(addStockTarget)} {addStockTarget.unit}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  কত {addStockTarget.unit} নতুন স্টক যোগ করবেন?
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={addStockQty}
                  onChange={(e) => setAddStockQty(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setAddStockTarget(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-md cursor-pointer"
                >
                  স্টক আপডেট করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
