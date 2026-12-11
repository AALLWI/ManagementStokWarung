import { createSlice, nanoid, PayloadAction } from "@reduxjs/toolkit";
import type { Category, Notice, Product, Sale, StockBatch, StockLog } from "../../types";
import { localDateKey, sellableStock } from "../../utils/stock";

export interface ShopState { categories: Category[]; products: Product[]; batches: StockBatch[]; sales: Sale[]; stockLogs: StockLog[]; notices: Notice[] }
const KEY = "warung-admin";

const cats: Category[] = ["Sembako", "Minuman", "Rokok", "Makanan Ringan", "Bumbu Dapur", "Kebutuhan Rumah Tangga"]
  .map((name, i) => ({ id: "c" + i, name, description: "", image: "" }));
const seed = (): ShopState => {
  const products: Product[] = ([["Beras Premium 5 kg", 0, 68000, 75000, 12], ["Minyak Goreng 1 L", 0, 16500, 18500, 24], ["Gula Pasir 1 kg", 0, 16000, 18000, 4],
    ["Telur Ayam", 0, 27000, 30000, 8], ["Mi Instan Goreng", 0, 2900, 3500, 80], ["Air Mineral 600 ml", 1, 2500, 4000, 48],
    ["Kopi Sachet", 1, 1300, 2000, 6], ["Teh Botol 450 ml", 1, 4000, 5500, 0], ["Rokok Kretek 12", 2, 21500, 24000, 30],
    ["Rokok Filter 16", 2, 29000, 32000, 9], ["Keripik Singkong", 3, 4000, 6000, 20], ["Kecap Manis 220 ml", 4, 8500, 10500, 15],
    ["Garam Dapur 250 g", 4, 2000, 3000, 25], ["Sabun Cuci Piring", 5, 4500, 6000, 3], ["Gas LPG 3 kg", 5, 18000, 22000, 7]] as const)
    .map(([name, c, cost, price, stock], i) => ({ id: "p" + i, name, unit: "pcs" as const, weightKg: 0, categoryId: "c" + c, description: "", cost, price, stock, minStock: 5, image: "", createdAt: new Date(Date.now() - i * 864e5).toISOString() }));
  const batches: StockBatch[] = products.filter(p => p.stock > 0).map(p => ({
    id: `initial-${p.id}`,
    productId: p.id,
    quantity: p.stock,
    expiryDate: "",
    receivedAt: p.createdAt,
  }));
  return { categories: cats, products, batches, sales: [], stockLogs: [], notices: [] };
};
export const loadShop = (): ShopState => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "") as ShopState;
    const products = saved.products.map(p => ({
      id: p.id,
      name: p.name,
      unit: "pcs" as const,
      weightKg: Number.isFinite(p.weightKg) && p.weightKg >= 0 ? p.weightKg : 0,
      categoryId: p.categoryId,
      description: p.description,
      cost: p.cost,
      price: p.price,
      stock: p.stock,
      minStock: p.minStock,
      image: p.image,
      createdAt: p.createdAt,
    }));
    const batches = Array.isArray(saved.batches) ? saved.batches : products.filter(p => p.stock > 0).map(p => ({
      id: `legacy-${p.id}`,
      productId: p.id,
      quantity: p.stock,
      expiryDate: "",
      receivedAt: p.createdAt,
    }));
    return {
      ...saved,
      products,
      batches,
      sales: Array.isArray(saved.sales) ? saved.sales : [],
      stockLogs: Array.isArray(saved.stockLogs) ? saved.stockLogs : [],
      notices: Array.isArray(saved.notices) ? saved.notices : [],
    };
  } catch {
    return seed();
  }
};
export const saveShop = (s: ShopState) => localStorage.setItem(KEY, JSON.stringify(s));

const notify = (s: ShopState, text: string) => { s.notices.unshift({ id: nanoid(), text, date: new Date().toISOString(), read: false }); s.notices.splice(50) };
const checkLevel = (s: ShopState, p: Product, before: number) => {
  if (p.stock <= 0 && before > 0) notify(s, `${p.name} habis`);
  else if (p.stock <= p.minStock && before > p.minStock) notify(s, `Stok ${p.name} hampir habis (${p.stock} pcs)`);
};
const consumeBatches = (s: ShopState, productId: string, quantity: number, allowExpired = true) => {
  const today = localDateKey();
  const batches = s.batches.filter(b => b.productId === productId && (allowExpired || !b.expiryDate || b.expiryDate >= today))
    .sort((a, b) => (a.expiryDate || "9999-12-31").localeCompare(b.expiryDate || "9999-12-31") || a.receivedAt.localeCompare(b.receivedAt));
  let remaining = quantity;
  for (const batch of batches) {
    const taken = Math.min(batch.quantity, remaining);
    batch.quantity -= taken;
    remaining -= taken;
    if (remaining === 0) break;
  }
  s.batches = s.batches.filter(b => b.quantity > 0);
};

const shop = createSlice({
  name: "shop", initialState: loadShop,
  reducers: {
    saveProduct(s, { payload }: PayloadAction<{ product: Product; initialExpiryDate: string }>) {
      const { product: payloadProduct, initialExpiryDate } = payload;
      const i = s.products.findIndex(p => p.id === payloadProduct.id);
      const product = { ...payloadProduct, unit: "pcs" as const, weightKg: Number(payloadProduct.weightKg.toFixed(3)) };
      if (i >= 0) {
        product.stock = s.products[i].stock;
        s.products[i] = product;
        notify(s, `Produk ${product.name} diperbarui`);
      } else {
        product.id = nanoid();
        product.createdAt = new Date().toISOString();
        s.products.unshift(product);
        if (product.stock > 0) {
          const date = new Date().toISOString();
          s.batches.unshift({ id: nanoid(), productId: product.id, quantity: product.stock, expiryDate: initialExpiryDate, receivedAt: date });
          s.stockLogs.unshift({ id: nanoid(), productId: product.id, name: product.name, before: 0, change: product.stock, after: product.stock, type: "Stock In", note: "Stok awal", date });
        }
        notify(s, `Produk ${product.name} ditambahkan`);
      }
    },
    deleteProduct(s, { payload }: PayloadAction<string>) {
      const p = s.products.find(x => x.id === payload);
      s.products = s.products.filter(x => x.id !== payload);
      s.batches = s.batches.filter(b => b.productId !== payload);
      if (p) notify(s, `Produk ${p.name} dihapus`);
    },
    adjustStock(s, { payload }: PayloadAction<{ id: string; change: number; note: string; expiryDate?: string }>) {
      const p = s.products.find(x => x.id === payload.id); if (!p) return;
      const before = p.stock; p.stock = Math.max(0, before + payload.change);
      const change = p.stock - before;
      const date = new Date().toISOString();
      if (change > 0) s.batches.unshift({ id: nanoid(), productId: p.id, quantity: change, expiryDate: payload.expiryDate ?? "", receivedAt: date });
      else if (change < 0) consumeBatches(s, p.id, -change);
      s.stockLogs.unshift({ id: nanoid(), productId: p.id, name: p.name, before, change, after: p.stock, type: payload.change >= 0 ? "Stock In" : "Stock Out", note: payload.note, date });
      notify(s, `Stok ${p.name}: ${before} → ${p.stock} pcs`); checkLevel(s, p, before);
    },
    recordSale(s, { payload }: PayloadAction<{ productId: string; quantity: number }>) {
      const p = s.products.find(product => product.id === payload.productId);
      if (!p || !Number.isInteger(payload.quantity) || payload.quantity <= 0 || sellableStock(s.batches, p.id) < payload.quantity) return;
      const before = p.stock;
      p.stock -= payload.quantity;
      consumeBatches(s, p.id, payload.quantity, false);
      const date = new Date().toISOString();
      const sale: Sale = { id: nanoid(), productId: p.id, productName: p.name, quantity: payload.quantity, unitPrice: p.price, total: p.price * payload.quantity, date };
      s.sales.unshift(sale);
      s.stockLogs.unshift({ id: nanoid(), productId: p.id, name: p.name, before, change: -payload.quantity, after: p.stock, type: "Stock Out", note: `Penjualan ${sale.id}`, date });
      notify(s, `Penjualan ${p.name}: ${payload.quantity} pcs`);
      checkLevel(s, p, before);
    },
    readAll(s) { s.notices.forEach(n => (n.read = true)) },
    clearProductsForTrial(s) {
      s.products = [];
      s.batches = [];
      s.sales = [];
      s.stockLogs = [];
      s.notices = [];
    },
  },
});
export const { saveProduct, deleteProduct, adjustStock, recordSale, readAll, clearProductsForTrial } = shop.actions;
export default shop.reducer;
