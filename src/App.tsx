import {
  FileText,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  Receipt,
  RefreshCw,
  Settings,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { BillPrintModal } from './components/BillPrintModal.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { MarketListView } from './components/MarketListView.tsx';
import { PastBillsView } from './components/PastBillsView.tsx';
import { PosBillingView } from './components/PosBillingView.tsx';
import { ProductsStockView } from './components/ProductsStockView.tsx';
import { SettingsSyncModal } from './components/SettingsSyncModal.tsx';
import type {
  MarketItem,
  PastBill,
  Product,
  ShopSettings,
  StoreData,
} from './types.ts';

type TabKey = 'dashboard' | 'pos' | 'bills' | 'stock' | 'market';

const NAV_ITEMS: { key: TabKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
  { key: 'pos', label: 'নতুন বিল (POS)', icon: Receipt },
  { key: 'bills', label: 'পুরনো বিল ও বকেয়া', icon: FileText },
  { key: 'stock', label: 'পণ্য ও স্টক', icon: Package },
  { key: 'market', label: 'বাজারের লিস্ট', icon: ShoppingBag },
];

const TAB_TITLES: Record<TabKey, string> = {
  dashboard: 'ড্যাশবোর্ড',
  pos: 'নতুন বিল ও কাস্টমার রসিদ',
  bills: 'পুরনো বিল ও বকেয়া খাতা',
  stock: 'পণ্যের তালিকা ও স্টক ব্যবস্থাপনা',
  market: 'বাজারের লিস্ট',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [printBill, setPrintBill] = useState<PastBill | null>(null);
  const [collectDueTarget, setCollectDueTarget] = useState<PastBill | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const showToast = useCallback((type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4000);
  }, []);

  const fetchStore = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/data');
      if (!res.ok) throw new Error('ডেটা লোড করা যায়নি');
      const data = (await res.json()) as StoreData;
      setStore(data);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStore();
  }, [fetchStore]);

  async function handleSaveBill(bill: PastBill, printAfter: boolean) {
    setSaving(true);
    try {
      const res = await fetch('/api/bills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bill, deductStock: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'বিল সংরক্ষণ ব্যর্থ হয়েছে');

      setStore((prev) =>
        prev
          ? {
              ...prev,
              pastBills: data.pastBills,
              products: data.products,
              settings: data.settings,
            }
          : prev
      );

      if (data.syncResult && !data.syncResult.ok) {
        showToast('err', `বিল সেভ হয়েছে, তবে Sheet সিঙ্ক ব্যর্থ: ${data.syncResult.message}`);
      } else if (data.syncResult?.ok) {
        showToast('ok', `বিল ${bill.billNo} সংরক্ষিত ও Google Sheet-এ সিঙ্ক হয়েছে।`);
      } else {
        showToast('ok', `বিল ${bill.billNo} সফলভাবে সংরক্ষিত হয়েছে।`);
      }

      if (printAfter) {
        setPrintBill(data.bill);
      }
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'বিল সংরক্ষণ ব্যর্থ হয়েছে');
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateBill(updated: PastBill) {
    setSaving(true);
    try {
      const res = await fetch('/api/bills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bill: updated, deductStock: false }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'বিল হালনাগাদ ব্যর্থ হয়েছে');

      setStore((prev) =>
        prev
          ? {
              ...prev,
              pastBills: data.pastBills,
              products: data.products,
              settings: data.settings,
            }
          : prev
      );
      showToast('ok', `বিল ${updated.billNo} হালনাগাদ হয়েছে।`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'হালনাগাদ ব্যর্থ হয়েছে');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveProducts(nextProducts: Product[]) {
    setSaving(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: nextProducts }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'পণ্য সংরক্ষণ ব্যর্থ হয়েছে');

      setStore((prev) =>
        prev
          ? {
              ...prev,
              products: data.products,
              settings: data.settings,
            }
          : prev
      );
      showToast('ok', 'পণ্য ও স্টক তালিকা হালনাগাদ হয়েছে।');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'সংরক্ষণ ব্যর্থ হয়েছে');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveMarketItems(nextItems: MarketItem[]) {
    setSaving(true);
    try {
      const res = await fetch('/api/market', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ marketItems: nextItems }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'বাজারের লিস্ট সংরক্ষণ ব্যর্থ হয়েছে');

      setStore((prev) =>
        prev
          ? {
              ...prev,
              marketItems: data.marketItems,
              settings: data.settings,
            }
          : prev
      );
      showToast('ok', 'বাজারের লিস্ট সংরক্ষিত হয়েছে।');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'সংরক্ষণ ব্যর্থ হয়েছে');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddProductToMarket(product: Product) {
    if (!store) return;
    const exists = store.marketItems.some(
      (m) => m.name.trim() === product.name.trim() && !m.bought
    );
    if (exists) {
      showToast('ok', `${product.name} ইতিমধ্যে বাজারের লিস্টে আছে।`);
      setActiveTab('market');
      return;
    }
    const nextId =
      store.marketItems.reduce((max, m) => Math.max(max, m.id), 1000) + 1;
    const nextItem: MarketItem = {
      id: nextId,
      name: product.name,
      qty: 10,
      unit: product.unit || 'পিস',
      rate: Math.round(product.price * 0.75),
      bought: false,
    };
    await handleSaveMarketItems([nextItem, ...store.marketItems]);
  }

  async function handleSaveSettings(nextSettings: Partial<ShopSettings>) {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextSettings),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'সেটিংস সংরক্ষণ ব্যর্থ হয়েছে');
    setStore((prev) => (prev ? { ...prev, settings: data.settings } : prev));
  }

  async function handlePullFromGas(gasUrl: string) {
    const res = await fetch('/api/gas/pull', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gasUrl }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Google Sheet থেকে লোড ব্যর্থ হয়েছে');
    setStore(data.store);
  }

  async function handlePushToGas(gasUrl: string) {
    const res = await fetch('/api/gas/push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gasUrl }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Google Sheet-এ পাঠানো ব্যর্থ হয়েছে');
    setStore((prev) =>
      prev
        ? {
            ...prev,
            settings: { ...prev.settings, lastSyncedAt: data.lastSyncedAt },
          }
        : prev
    );
  }

  const shopName = store?.settings.shopName || 'ক্লাসিক টেলার্স';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <span className="text-base font-bold text-slate-900 truncate">
            {shopName}
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="মেনু বন্ধ করুন"
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-teal-50 text-teal-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-teal-700' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200">
          <button
            type="button"
            onClick={() => {
              setSettingsOpen(true);
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Settings className="w-4 h-4 text-slate-400 shrink-0" />
            <span>দোকান ও Google Sheet</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="no-print h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="মেনু খুলুন"
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                দোকান হিসাব
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="font-semibold text-slate-900 truncate">
                {TAB_TITLES[activeTab]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">
                {store?.settings.gasUrl ? 'Google Sheet সিঙ্ক' : 'Sheet সংযোগ'}
              </span>
              <span className="sm:hidden">সিঙ্ক</span>
            </button>

            {activeTab !== 'pos' && (
              <button
                type="button"
                onClick={() => setActiveTab('pos')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                নতুন বিল
              </button>
            )}
          </div>
        </header>

        {/* Notification Toast */}
        {toast && (
          <div className="no-print px-4 sm:px-6 pt-4">
            <div
              className={`px-4 py-2.5 text-xs font-medium rounded-md border flex items-center justify-between gap-3 ${
                toast.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="বার্তা বন্ধ করুন"
                className="text-current opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Content Viewport */}
        <main className="no-print flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">
          {loading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-28 bg-white border border-slate-200 rounded-lg animate-pulse"
                  />
                ))}
              </div>
              <div className="h-80 bg-white border border-slate-200 rounded-lg animate-pulse" />
            </div>
          ) : loadError || !store ? (
            <div className="bg-white border border-slate-200 rounded-lg p-10 text-center space-y-3">
              <p className="text-sm font-medium text-red-700">
                {loadError || 'ডেটা পাওয়া যায়নি'}
              </p>
              <button
                type="button"
                onClick={fetchStore}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md cursor-pointer"
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  products={store.products}
                  pastBills={store.pastBills}
                  onNavigate={(tab) => setActiveTab(tab)}
                  onPrintBill={(bill) => setPrintBill(bill)}
                  onCollectDue={(bill) => {
                    setCollectDueTarget(bill);
                    setActiveTab('bills');
                  }}
                  onAddToMarketList={handleAddProductToMarket}
                />
              )}

              {activeTab === 'pos' && (
                <PosBillingView
                  products={store.products}
                  pastBills={store.pastBills}
                  saving={saving}
                  onSaveBill={handleSaveBill}
                />
              )}

              {activeTab === 'bills' && (
                <PastBillsView
                  pastBills={store.pastBills}
                  saving={saving}
                  initialCollectBill={collectDueTarget}
                  onClearInitialCollect={() => setCollectDueTarget(null)}
                  onUpdateBill={handleUpdateBill}
                  onPrintBill={(bill) => setPrintBill(bill)}
                />
              )}

              {activeTab === 'stock' && (
                <ProductsStockView
                  products={store.products}
                  saving={saving}
                  onSaveProducts={handleSaveProducts}
                />
              )}

              {activeTab === 'market' && (
                <MarketListView
                  marketItems={store.marketItems}
                  saving={saving}
                  onSaveMarketItems={handleSaveMarketItems}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Printable Invoice Modal */}
      {store && (
        <BillPrintModal
          bill={printBill}
          settings={store.settings}
          onClose={() => setPrintBill(null)}
        />
      )}

      {/* Settings & Google Sheet Sync Modal */}
      {store && settingsOpen && (
        <SettingsSyncModal
          open={settingsOpen}
          settings={store.settings}
          onClose={() => setSettingsOpen(false)}
          onSaveSettings={handleSaveSettings}
          onPullFromGas={handlePullFromGas}
          onPushToGas={handlePushToGas}
        />
      )}
    </div>
  );
}
