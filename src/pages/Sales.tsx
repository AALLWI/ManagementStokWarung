import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks";
import { recordSale } from "../features/shop/shopSlice";
import { pushToast } from "../features/shop/toastSlice";
import { rupiah } from "../utils/format";
import { sellableStock } from "../utils/stock";

const inp = "w-full h-11 dark:bg-blackPrimary bg-white border border-gray-700 px-3 outline-0 focus:border-gray-400";

const Sales = () => {
  const dispatch = useAppDispatch();
  const { products, batches, sales } = useAppSelector(s => s.shop);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");
  const availableProducts = useMemo(
    () => products.filter(p => sellableStock(batches, p.id) > 0),
    [products, batches],
  );
  const selectedProduct = products.find(p => p.id === productId);
  const availableQuantity = selectedProduct ? sellableStock(batches, selectedProduct.id) : 0;
  const quantityValue = Number(quantity);
  const total = selectedProduct && Number.isInteger(quantityValue) && quantityValue > 0
    ? selectedProduct.price * quantityValue
    : 0;
  const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0);
  const totalSold = sales.reduce((sum, sale) => sum + sale.quantity, 0);
  const date = (value: string) => new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

  const submitSale = () => {
    if (!selectedProduct) {
      setError("Pilih produk terlebih dahulu");
      return;
    }
    if (!Number.isInteger(quantityValue) || quantityValue <= 0) {
      setError("Jumlah penjualan harus bilangan pcs lebih dari nol");
      return;
    }
    if (quantityValue > availableQuantity) {
      setError(`Stok yang dapat dijual hanya ${availableQuantity} pcs`);
      return;
    }
    dispatch(recordSale({ productId: selectedProduct.id, quantity: quantityValue }));
    dispatch(pushToast("Penjualan dicatat dan stok diperbarui"));
    setQuantity("1");
    setError("");
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-3xl font-bold">Penjualan</h1>
          <p className="text-gray-500 mt-1">Catat satu produk per transaksi. Stok berkurang otomatis.</p>
        </div>
        <Link to="/products" className="underline underline-offset-4">Kelola produk & stok</Link>
      </div>

      <section className="grid sm:grid-cols-3 gap-4 mb-8" aria-label="Ringkasan penjualan">
        {[
          ["Jumlah transaksi", sales.length],
          ["Total pcs terjual", totalSold],
          ["Total penjualan", rupiah(totalSales)],
        ].map(([label, value]) => (
          <article key={String(label)} className="border border-gray-700 p-5 dark:bg-blackPrimary bg-white">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold mt-2">{value}</p>
          </article>
        ))}
      </section>

      <section className="max-w-2xl border border-gray-700 p-5 mb-8">
        <h2 className="text-xl font-semibold mb-4">Catat penjualan</h2>
        {!availableProducts.length && (
          <p className="text-gray-500 mb-4">
            Belum ada stok yang dapat dijual. Produk kedaluwarsa tidak bisa dipilih.{" "}
            <Link to="/products" className="underline underline-offset-4">Tambah atau atur stok</Link>.
          </p>
        )}
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">Produk
            <select className={inp} value={productId} onChange={e => { setProductId(e.target.value); setError("") }}>
              <option value="">Pilih produk</option>
              {availableProducts.map(p => (
                <option key={p.id} value={p.id}>{p.name} — {sellableStock(batches, p.id)} pcs tersedia</option>
              ))}
            </select>
          </label>
          <label className="block">Jumlah (pcs)
            <input type="number" min={1} step={1} className={inp} value={quantity}
              onChange={e => { setQuantity(e.target.value); setError("") }} />
          </label>
          <div>
            <p className="text-sm text-gray-500">Harga per pcs</p>
            <p className="font-semibold">{selectedProduct ? rupiah(selectedProduct.price) : "—"}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-xl font-bold">{rupiah(total)}</p>
          </div>
        </div>
        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
        <button className="mt-5 h-11 px-5 bg-white text-blackPrimary dark:bg-whiteSecondary font-semibold disabled:opacity-40"
          disabled={!selectedProduct}
          onClick={submitSale}>Simpan penjualan</button>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-3">Riwayat penjualan</h2>
        <div className="overflow-x-auto border border-gray-700">
          <table className="w-full text-left">
            <thead className="border-b border-gray-700">
              <tr>{["Waktu", "Produk", "Jumlah", "Harga per pcs", "Total"].map(label =>
                <th key={label} className="p-3 whitespace-nowrap">{label}</th>)}</tr>
            </thead>
            <tbody>
              {sales.map(sale => (
                <tr key={sale.id} className="border-b border-gray-800">
                  <td className="p-3 whitespace-nowrap">{date(sale.date)}</td>
                  <td className="p-3">{sale.productName}</td>
                  <td className="p-3">{sale.quantity} pcs</td>
                  <td className="p-3 whitespace-nowrap">{rupiah(sale.unitPrice)}</td>
                  <td className="p-3 whitespace-nowrap font-semibold">{rupiah(sale.total)}</td>
                </tr>
              ))}
              {!sales.length && <tr><td colSpan={5} className="p-6 text-center text-gray-500">Belum ada transaksi penjualan.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export default Sales;
