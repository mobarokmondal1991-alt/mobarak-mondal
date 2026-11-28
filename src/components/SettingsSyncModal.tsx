import { CloudDownload, CloudUpload, Save, X } from 'lucide-react';
import { useState } from 'react';
import type { ShopSettings } from '../types.ts';
import { formatSyncTimestamp } from '../utils/format.ts';

interface SettingsSyncModalProps {
  open: boolean;
  settings: ShopSettings;
  onClose: () => void;
  onSaveSettings: (next: Partial<ShopSettings>) => Promise<void>;
  onPullFromGas: (gasUrl: string) => Promise<void>;
  onPushToGas: (gasUrl: string) => Promise<void>;
}

export function SettingsSyncModal({
  open,
  settings,
  onClose,
  onSaveSettings,
  onPullFromGas,
  onPushToGas,
}: SettingsSyncModalProps) {
  const [shopName, setShopName] = useState(settings.shopName);
  const [shopAddress, setShopAddress] = useState(settings.shopAddress);
  const [shopPhone, setShopPhone] = useState(settings.shopPhone);
  const [gasUrl, setGasUrl] = useState(settings.gasUrl);
  const [autoSync, setAutoSync] = useState(settings.autoSync);
  const [busy, setBusy] = useState<'save' | 'pull' | 'push' | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  if (!open) return null;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy('save');
    setFeedback(null);
    try {
      await onSaveSettings({
        shopName,
        shopAddress,
        shopPhone,
        gasUrl,
        autoSync,
      });
      setFeedback({ type: 'ok', text: 'দোকানের তথ্য ও সেটিংস সংরক্ষিত হয়েছে।' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'সংরক্ষণ ব্যর্থ হয়েছে।',
      });
    } finally {
      setBusy(null);
    }
  }

  async function handlePull() {
    setBusy('pull');
    setFeedback(null);
    try {
      await onPullFromGas(gasUrl);
      setFeedback({
        type: 'ok',
        text: 'Google Sheet (doGet) থেকে সব তথ্য সফলভাবে লোড হয়েছে।',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Google Sheet থেকে লোড ব্যর্থ হয়েছে।',
      });
    } finally {
      setBusy(null);
    }
  }

  async function handlePush() {
    setBusy('push');
    setFeedback(null);
    try {
      await onPushToGas(gasUrl);
      setFeedback({
        type: 'ok',
        text: 'পণ্য, স্টক ও বাজারের লিস্ট Google Sheet-এ পাঠানো হয়েছে।',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Google Sheet-এ পাঠানো ব্যর্থ হয়েছে।',
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-lg w-full max-w-xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h2 id="settings-modal-title" className="text-base font-semibold text-slate-900">
            দোকান সেটিংস ও Google Sheet সিঙ্ক
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              দোকানের তথ্য (প্রিন্ট বিলে দেখাবে)
            </h3>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                দোকানের নাম
              </label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ঠিকানা
                </label>
                <input
                  type="text"
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ফোন নম্বর
                </label>
                <input
                  type="text"
                  value={shopPhone}
                  onChange={(e) => setShopPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Google Apps Script ওয়েব অ্যাপ সংযোগ
              </h3>
              <span className="text-xs text-slate-500">
                সর্বশেষ সিঙ্ক: {formatSyncTimestamp(settings.lastSyncedAt)}
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              আপনার Google Sheet-এ Apps Script টি Deploy (Web App → Anyone) করে প্রাপ্ত
              URL নিচে পেস্ট করুন। তাহলে প্রতিটি নতুন বিল (`ADD_BILL`) এবং স্টক/বাজার
              পরিবর্তন (`SYNC_ALL`) সরাসরি আপনার Google Sheet-এ জমা হবে।
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Apps Script Web App URL
              </label>
              <input
                type="url"
                value={gasUrl}
                onChange={(e) => setGasUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3 py-2 text-xs font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoSync}
                onChange={(e) => setAutoSync(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <span>বিল বা স্টক পরিবর্তন করলে স্বয়ংক্রিয়ভাবে Google Sheet-এ সিঙ্ক করুন</span>
            </label>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                disabled={busy !== null || !gasUrl.trim()}
                onClick={handlePull}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-md transition-colors cursor-pointer"
              >
                <CloudDownload className="w-4 h-4" />
                {busy === 'pull' ? 'লোড হচ্ছে...' : 'Sheet থেকে ডেটা আনুন'}
              </button>
              <button
                type="button"
                disabled={busy !== null || !gasUrl.trim()}
                onClick={handlePush}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 disabled:opacity-50 rounded-md transition-colors cursor-pointer"
              >
                <CloudUpload className="w-4 h-4" />
                {busy === 'push' ? 'পাঠানো হচ্ছে...' : 'Sheet-এ স্টক ও বাজার পাঠান'}
              </button>
            </div>
          </div>

          {feedback && (
            <div
              className={`text-xs font-medium px-3 py-2 rounded border ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
            >
              বন্ধ করুন
            </button>
            <button
              type="submit"
              disabled={busy !== null}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-md cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {busy === 'save' ? 'সংরক্ষণ হচ্ছে...' : 'সেটিংস সংরক্ষণ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
