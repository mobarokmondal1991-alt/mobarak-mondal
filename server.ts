import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  BillItem,
  MarketItem,
  PastBill,
  Product,
  ShopSettings,
  StoreData,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

function createSeedData(): StoreData {
  return {
    settings: {
      shopName: 'ক্লাসিক টেলার্স এন্ড বস্ত্র বিতান',
      shopAddress: 'স্টেশন রোড, নিউ মার্কেট, ঢাকা',
      shopPhone: '01711-000000',
      gasUrl: '',
      autoSync: false,
      lastSyncedAt: null,
    },
    products: [
      {
        id: 1,
        sl: 1,
        name: 'পাঞ্জাবি সেলাই (স্ট্যান্ডার্ড)',
        category: 'টেলার্স',
        unit: 'পিস',
        price: 550,
        openingStock: 40,
        addedStock: 0,
        soldQty: 14,
      },
      {
        id: 2,
        sl: 2,
        name: 'শার্ট সেলাই (ফর্মাল)',
        category: 'টেলার্স',
        unit: 'পিস',
        price: 450,
        openingStock: 35,
        addedStock: 10,
        soldQty: 18,
      },
      {
        id: 3,
        sl: 3,
        name: 'প্যান্ট সেলাই (গ্যাবার্ডিন/ফর্মাল)',
        category: 'টেলার্স',
        unit: 'পিস',
        price: 600,
        openingStock: 30,
        addedStock: 5,
        soldQty: 11,
      },
      {
        id: 4,
        sl: 4,
        name: 'কাবলি সেট সেলাই',
        category: 'টেলার্স',
        unit: 'সেট',
        price: 950,
        openingStock: 20,
        addedStock: 0,
        soldQty: 6,
      },
      {
        id: 5,
        sl: 5,
        name: 'প্রিমিয়াম সুতি কাপড় (সাদা)',
        category: 'কাপড়',
        unit: 'মিটার',
        price: 320,
        openingStock: 50,
        addedStock: 20,
        soldQty: 42,
      },
      {
        id: 6,
        sl: 6,
        name: 'লিনেন কটন কাপড় (নেভি ব্লু)',
        category: 'কাপড়',
        unit: 'মিটার',
        price: 420,
        openingStock: 25,
        addedStock: 0,
        soldQty: 21,
      },
      {
        id: 7,
        sl: 7,
        name: 'অরবিন্দ শার্টিং কাপড়',
        category: 'কাপড়',
        unit: 'গজ',
        price: 380,
        openingStock: 18,
        addedStock: 0,
        soldQty: 18,
      },
      {
        id: 8,
        sl: 8,
        name: 'বকরম ও কলার ইন্টারলাইনিং',
        category: 'আনুষঙ্গিক',
        unit: 'মিটার',
        price: 85,
        openingStock: 30,
        addedStock: 15,
        soldQty: 24,
      },
      {
        id: 9,
        sl: 9,
        name: 'পকেট কাপড় (সাদা পপলিন)',
        category: 'আনুষঙ্গিক',
        unit: 'মিটার',
        price: 95,
        openingStock: 22,
        addedStock: 0,
        soldQty: 18,
      },
      {
        id: 10,
        sl: 10,
        name: 'মেটাল বোতাম (পাঞ্জাবি সেট)',
        category: 'আনুষঙ্গিক',
        unit: 'সেট',
        price: 120,
        openingStock: 20,
        addedStock: 10,
        soldQty: 9,
      },
    ],
    pastBills: [
      {
        billNo: 'CT-1005',
        date: '28/11/2026',
        customer: 'মোঃ রফিকুল ইসলাম',
        phone: '01712-458921',
        itemsSummary: 'পাঞ্জাবি সেলাই (২ পিস), প্রিমিয়াম সুতি কাপড় (৫ মিটার)',
        items: [
          {
            productId: 1,
            name: 'পাঞ্জাবি সেলাই (স্ট্যান্ডার্ড)',
            price: 550,
            qty: 2,
            unit: 'পিস',
            total: 1100,
          },
          {
            productId: 5,
            name: 'প্রিমিয়াম সুতি কাপড় (সাদা)',
            price: 320,
            qty: 5,
            unit: 'মিটার',
            total: 1600,
          },
        ],
        grandTotal: 2700,
        amountPaid: 2700,
        dueAmount: 0,
        paymentMethod: 'বিকাশ (bKash)',
        status: 'পরিশোধিত',
        remarks: 'ডেলিভারি সম্পূর্ণ',
      },
      {
        billNo: 'CT-1004',
        date: '27/11/2026',
        customer: 'তানভীর আহমেদ',
        phone: '01819-334410',
        itemsSummary: 'কাবলি সেট সেলাই (১ সেট), লিনেন কটন কাপড় (৪ মিটার)',
        items: [
          {
            productId: 4,
            name: 'কাবলি সেট সেলাই',
            price: 950,
            qty: 1,
            unit: 'সেট',
            total: 950,
          },
          {
            productId: 6,
            name: 'লিনেন কটন কাপড় (নেভি ব্লু)',
            price: 420,
            qty: 4,
            unit: 'মিটার',
            total: 1680,
          },
        ],
        grandTotal: 2630,
        amountPaid: 1500,
        dueAmount: 1130,
        paymentMethod: 'নগদ (Cash)',
        status: 'আংশিক বকেয়া',
        remarks: 'শুক্রবার ডেলিভারির সময় বাকি টাকা দেবেন',
      },
      {
        billNo: 'CT-1003',
        date: '26/11/2026',
        customer: 'কামরুল হাসান',
        phone: '01911-778822',
        itemsSummary: 'শার্ট সেলাই (২ পিস), প্যান্ট সেলাই (১ পিস)',
        items: [
          {
            productId: 2,
            name: 'শার্ট সেলাই (ফর্মাল)',
            price: 450,
            qty: 2,
            unit: 'পিস',
            total: 900,
          },
          {
            productId: 3,
            name: 'প্যান্ট সেলাই (গ্যাবার্ডিন/ফর্মাল)',
            price: 600,
            qty: 1,
            unit: 'পিস',
            total: 600,
          },
        ],
        grandTotal: 1500,
        amountPaid: 0,
        dueAmount: 1500,
        paymentMethod: 'নগদ (Cash)',
        status: 'সম্পূর্ণ বকেয়া',
        remarks: 'বাকি খাতায় লেখা আছে',
      },
      {
        billNo: 'CT-1002',
        date: '25/11/2026',
        customer: 'সায়েম চৌধুরী',
        phone: '01670-112299',
        itemsSummary: 'পাঞ্জাবি সেলাই (১ পিস), মেটাল বোতাম (১ সেট)',
        items: [
          {
            productId: 1,
            name: 'পাঞ্জাবি সেলাই (স্ট্যান্ডার্ড)',
            price: 550,
            qty: 1,
            unit: 'পিস',
            total: 550,
          },
          {
            productId: 10,
            name: 'মেটাল বোতাম (পাঞ্জাবি সেট)',
            price: 120,
            qty: 1,
            unit: 'সেট',
            total: 120,
          },
        ],
        grandTotal: 670,
        amountPaid: 670,
        dueAmount: 0,
        paymentMethod: 'নগদ (Cash)',
        status: 'পরিশোধিত',
        remarks: '-',
      },
    ],
    marketItems: [
      {
        id: 1001,
        name: 'অরবিন্দ শার্টিং কাপড় (সাদা ও স্কাই)',
        qty: 20,
        unit: 'গজ',
        rate: 290,
        bought: false,
      },
      {
        id: 1002,
        name: 'সাদা সুইং থ্রেড (কোটস সুতা)',
        qty: 2,
        unit: 'ডজন',
        rate: 360,
        bought: true,
      },
      {
        id: 1003,
        name: 'লিনেন কটন কাপড় (নেভি ও ব্ল্যাক)',
        qty: 15,
        unit: 'মিটার',
        rate: 330,
        bought: false,
      },
      {
        id: 1004,
        name: 'চেইন ও হুক (প্যান্টের জন্য)',
        qty: 50,
        unit: 'পিস',
        rate: 18,
        bought: false,
      },
    ],
  };
}

function readStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StoreData;
    return {
      products: Array.isArray(parsed.products) ? parsed.products : [],
      pastBills: Array.isArray(parsed.pastBills) ? parsed.pastBills : [],
      marketItems: Array.isArray(parsed.marketItems) ? parsed.marketItems : [],
      settings: parsed.settings ?? createSeedData().settings,
    };
  } catch {
    const seed = createSeedData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

function writeStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function isValidGasUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:') return false;
    return (
      u.hostname === 'script.google.com' ||
      u.hostname === 'script.googleusercontent.com'
    );
  } catch {
    return false;
  }
}

async function postToGas(
  gasUrl: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; message: string }> {
  if (!isValidGasUrl(gasUrl)) {
    return {
      ok: false,
      message:
        'বৈধ Google Apps Script URL পাওয়া যায়নি (https://script.google.com/... হতে হবে)।',
    };
  }
  try {
    const res = await fetch(gasUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });
    const text = await res.text();
    let parsed: { status?: string } | null = null;
    try {
      parsed = JSON.parse(text) as { status?: string };
    } catch {
      parsed = null;
    }
    if (res.ok && (!parsed || parsed.status === 'saved' || parsed.status === 'success')) {
      return { ok: true, message: 'Google Sheet-এ সফলভাবে সংরক্ষিত হয়েছে।' };
    }
    return {
      ok: false,
      message: `Google Sheet রেসপন্স ত্রুটি (${res.status})`,
    };
  } catch (err) {
    return {
      ok: false,
      message: `সিঙ্ক ব্যর্থ হয়েছে: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
    };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/data', (_req: Request, res: Response) => {
    const store = readStore();
    res.json(store);
  });

  app.post('/api/settings', (req: Request, res: Response) => {
    const store = readStore();
    const body = req.body as Partial<ShopSettings>;
    const nextGasUrl =
      typeof body.gasUrl === 'string' ? body.gasUrl.trim() : store.settings.gasUrl;

    if (nextGasUrl && !isValidGasUrl(nextGasUrl)) {
      res.status(400).json({
        error:
          'Google Apps Script URL অবশ্যই https://script.google.com/... দিয়ে শুরু হতে হবে।',
      });
      return;
    }

    store.settings = {
      shopName:
        typeof body.shopName === 'string' && body.shopName.trim()
          ? body.shopName.trim()
          : store.settings.shopName,
      shopAddress:
        typeof body.shopAddress === 'string'
          ? body.shopAddress.trim()
          : store.settings.shopAddress,
      shopPhone:
        typeof body.shopPhone === 'string'
          ? body.shopPhone.trim()
          : store.settings.shopPhone,
      gasUrl: nextGasUrl,
      autoSync:
        typeof body.autoSync === 'boolean'
          ? body.autoSync
          : store.settings.autoSync,
      lastSyncedAt: store.settings.lastSyncedAt,
    };
    writeStore(store);
    res.json({ settings: store.settings });
  });

  app.post('/api/products', async (req: Request, res: Response) => {
    const store = readStore();
    const body = req.body as { products?: Product[] };
    if (!Array.isArray(body.products)) {
      res.status(400).json({ error: 'সঠিক পণ্যের তালিকা পাঠানো হয়নি।' });
      return;
    }

    const normalized: Product[] = body.products.map((p, idx) => ({
      id: Number(p.id) || idx + 1,
      sl: idx + 1,
      name: String(p.name || '').trim(),
      category: String(p.category || 'টেলার্স').trim(),
      unit: String(p.unit || 'পিস').trim(),
      price: Math.max(0, Number(p.price) || 0),
      openingStock: Math.max(0, Number(p.openingStock ?? 20)),
      addedStock: Math.max(0, Number(p.addedStock) || 0),
      soldQty: Math.max(0, Number(p.soldQty) || 0),
    })).filter((p) => p.name.length > 0);

    store.products = normalized;
    writeStore(store);

    let syncResult: { ok: boolean; message: string } | null = null;
    if (store.settings.autoSync && store.settings.gasUrl) {
      syncResult = await postToGas(store.settings.gasUrl, {
        action: 'SYNC_ALL',
        products: store.products,
        marketItems: store.marketItems,
      });
      if (syncResult.ok) {
        store.settings.lastSyncedAt = new Date().toISOString();
        writeStore(store);
      }
    }

    res.json({
      products: store.products,
      settings: store.settings,
      syncResult,
    });
  });

  app.post('/api/market', async (req: Request, res: Response) => {
    const store = readStore();
    const body = req.body as { marketItems?: MarketItem[] };
    if (!Array.isArray(body.marketItems)) {
      res.status(400).json({ error: 'সঠিক বাজারের তালিকা পাঠানো হয়নি।' });
      return;
    }

    const normalized: MarketItem[] = body.marketItems
      .map((m, idx) => ({
        id: Number(m.id) || idx + 1001,
        name: String(m.name || '').trim(),
        qty: Math.max(0.01, Number(m.qty) || 1),
        unit: String(m.unit || 'পিস').trim(),
        rate: Math.max(0, Number(m.rate) || 0),
        bought: Boolean(m.bought),
      }))
      .filter((m) => m.name.length > 0);

    store.marketItems = normalized;
    writeStore(store);

    let syncResult: { ok: boolean; message: string } | null = null;
    if (store.settings.autoSync && store.settings.gasUrl) {
      syncResult = await postToGas(store.settings.gasUrl, {
        action: 'SYNC_ALL',
        products: store.products,
        marketItems: store.marketItems,
      });
      if (syncResult.ok) {
        store.settings.lastSyncedAt = new Date().toISOString();
        writeStore(store);
      }
    }

    res.json({
      marketItems: store.marketItems,
      settings: store.settings,
      syncResult,
    });
  });

  app.post('/api/bills', async (req: Request, res: Response) => {
    const store = readStore();
    const body = req.body as {
      bill?: PastBill & { items?: BillItem[] };
      deductStock?: boolean;
    };

    if (!body.bill || !body.bill.billNo) {
      res.status(400).json({ error: 'বিলের তথ্য অসম্পূর্ণ।' });
      return;
    }

    const incoming = body.bill;
    const grandTotal = Math.max(0, Number(incoming.grandTotal) || 0);
    const amountPaid = Math.max(0, Math.min(grandTotal, Number(incoming.amountPaid) || 0));
    const dueAmount = Math.max(0, grandTotal - amountPaid);
    const status =
      dueAmount <= 0
        ? 'পরিশোধিত'
        : amountPaid > 0
          ? 'আংশিক বকেয়া'
          : 'সম্পূর্ণ বকেয়া';

    const cleanBill: PastBill = {
      billNo: String(incoming.billNo).trim(),
      date: String(incoming.date || new Date().toLocaleDateString('en-GB')),
      customer: String(incoming.customer || 'সাধারণ ক্রেতা').trim() || 'সাধারণ ক্রেতা',
      phone: String(incoming.phone || '-').trim() || '-',
      itemsSummary: String(incoming.itemsSummary || '').trim(),
      items: Array.isArray(incoming.items) ? incoming.items : undefined,
      grandTotal,
      amountPaid,
      dueAmount,
      paymentMethod: String(incoming.paymentMethod || 'নগদ (Cash)'),
      status,
      remarks: String(incoming.remarks || '-').trim() || '-',
    };

    const existingIdx = store.pastBills.findIndex(
      (b) => b.billNo.trim() === cleanBill.billNo
    );

    if (existingIdx >= 0) {
      const existing = store.pastBills[existingIdx];
      store.pastBills[existingIdx] = {
        ...existing,
        ...cleanBill,
        items: cleanBill.items ?? existing.items,
      };
    } else {
      store.pastBills.unshift(cleanBill);
      if (body.deductStock !== false && Array.isArray(cleanBill.items)) {
        for (const item of cleanBill.items) {
          const prodIdx = store.products.findIndex(
            (p) =>
              (item.productId !== undefined && p.id === item.productId) ||
              p.name.trim() === item.name.trim()
          );
          if (prodIdx >= 0) {
            store.products[prodIdx] = {
              ...store.products[prodIdx],
              soldQty: store.products[prodIdx].soldQty + Number(item.qty || 0),
            };
          }
        }
      }
    }

    writeStore(store);

    let syncResult: { ok: boolean; message: string } | null = null;
    if (store.settings.autoSync && store.settings.gasUrl) {
      syncResult = await postToGas(store.settings.gasUrl, {
        action: 'ADD_BILL',
        bill: cleanBill,
        products: store.products,
      });
      if (syncResult.ok) {
        store.settings.lastSyncedAt = new Date().toISOString();
        writeStore(store);
      }
    }

    res.json({
      bill: cleanBill,
      pastBills: store.pastBills,
      products: store.products,
      settings: store.settings,
      syncResult,
    });
  });

  app.post('/api/gas/pull', async (req: Request, res: Response) => {
    const store = readStore();
    const urlToUse =
      typeof req.body?.gasUrl === 'string' && req.body.gasUrl.trim()
        ? req.body.gasUrl.trim()
        : store.settings.gasUrl;

    if (!isValidGasUrl(urlToUse)) {
      res.status(400).json({
        error:
          'বৈধ Google Apps Script Web App URL দিন (https://script.google.com/macros/s/.../exec)।',
      });
      return;
    }

    try {
      const response = await fetch(urlToUse, {
        method: 'GET',
        redirect: 'follow',
      });
      if (!response.ok) {
        res.status(502).json({
          error: `Google Sheet থেকে ডেটা পাওয়া যায়নি (HTTP ${response.status})।`,
        });
        return;
      }
      const data = (await response.json()) as {
        status?: string;
        products?: Product[];
        pastBills?: PastBill[];
        marketItems?: MarketItem[];
      };

      if (data.status !== 'success') {
        res.status(502).json({
          error: 'Google Apps Script থেকে সঠিক JSON পাওয়া যায়নি।',
        });
        return;
      }

      const prevItemsMap = new Map<string, BillItem[]>();
      for (const b of store.pastBills) {
        if (b.items && b.items.length > 0) {
          prevItemsMap.set(b.billNo, b.items);
        }
      }

      if (Array.isArray(data.products)) {
        store.products = data.products;
      }
      if (Array.isArray(data.pastBills)) {
        store.pastBills = data.pastBills.map((b) => ({
          ...b,
          items: b.items ?? prevItemsMap.get(b.billNo),
        }));
      }
      if (Array.isArray(data.marketItems)) {
        store.marketItems = data.marketItems;
      }

      store.settings.gasUrl = urlToUse;
      store.settings.lastSyncedAt = new Date().toISOString();
      writeStore(store);

      res.json({
        ok: true,
        message: 'Google Sheet থেকে সব তথ্য সফলভাবে লোড হয়েছে।',
        store,
      });
    } catch (err) {
      res.status(502).json({
        error: `সংযোগ ব্যর্থ: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      });
    }
  });

  app.post('/api/gas/push', async (req: Request, res: Response) => {
    const store = readStore();
    const urlToUse =
      typeof req.body?.gasUrl === 'string' && req.body.gasUrl.trim()
        ? req.body.gasUrl.trim()
        : store.settings.gasUrl;

    if (!isValidGasUrl(urlToUse)) {
      res.status(400).json({
        error:
          'বৈধ Google Apps Script Web App URL দিন (https://script.google.com/macros/s/.../exec)।',
      });
      return;
    }

    const syncResult = await postToGas(urlToUse, {
      action: 'SYNC_ALL',
      products: store.products,
      marketItems: store.marketItems,
    });

    if (!syncResult.ok) {
      res.status(502).json({ error: syncResult.message });
      return;
    }

    store.settings.gasUrl = urlToUse;
    store.settings.lastSyncedAt = new Date().toISOString();
    writeStore(store);

    res.json({
      ok: true,
      message: syncResult.message,
      lastSyncedAt: store.settings.lastSyncedAt,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
