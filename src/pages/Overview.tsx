import { Link } from "react-router-dom";
import { useAppSelector } from "../hooks";
import { formatWeight, rupiah } from "../utils/format";

const Overview = () => {
  const { products, stockLogs, categories } = useAppSelector(s => s.shop);
  const lowStock = products
    .filter(p => p.stock <= p.minStock)
    .sort((a, b) => a.stock - b.stock);
  const inventoryValue = products.reduce((total, p) => total + p.stock * p.cost, 0);
  const inventoryWeight = products.reduce((total, p) => total + p.stock * p.weightKg, 0);
  const recentLogs = stockLogs.slice(0, 6);
  const date = (value: string) => new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-3xl font-bold">Ringkasan Stok</h1>
          <p className="text-gray-500 mt-1">Pantau persediaan dan perubahan stok warung.</p>
        </div>
        <Link to="/products" className="h-11 px-5 inline-flex items-center bg-white text-blackPrimary dark:bg-whiteSecondary font-semibold hover:opacity-90">
          Kelola produk & stok
        </Link>
      </div>

      <section aria-label="Ringkasan persediaan" className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
        {[
          ["Produk terdaftar", products.length],
          ["Stok menipis", lowStock.filter(p => p.stock > 0).length],
          ["Stok habis", lowStock.filter(p => p.stock <= 0).length],
          ["Nilai persediaan", rupiah(inventoryValue)],
          ["Berat persediaan tercatat", formatWeight(inventoryWeight)],
        ].map(([label, value]) => (
          <article key={String(label)} className="border border-gray-700 p-5 dark:bg-blackPrimary bg-white">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold mt-2">{value}</p>
          </article>
        ))}
      </section>

      <section className="mb-8">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-xl font-semibold">Perlu diperiksa</h2>
            <p className="text-sm text-gray-500">Produk dengan stok sama dengan atau di bawah batas minimum.</p>
          </div>
          <Link to="/products" className="text-sm underline underline-offset-4">Lihat semua produk</Link>
        </div>
        <div className="overflow-x-auto border border-gray-700">
          <table className="w-full text-left">
            <thead className="border-b border-gray-700">
              <tr>{["Produk", "Kategori", "Stok sekarang", "Batas minimum", "Kondisi"].map(label =>
                <th key={label} className="p-3 whitespace-nowrap">{label}</th>)}</tr>
            </thead>
            <tbody>
              {lowStock.slice(0, 8).map(p => (
                <tr key={p.id} className="border-b border-gray-800">
                  <td className="p-3">{p.name}</td>
                  <td className="p-3">{categories.find(category => category.id === p.categoryId)?.name ?? "—"}</td>
                  <td className={`p-3 font-semibold ${p.stock <= 0 ? "text-red-500" : "text-yellow-500"}`}>{p.stock} {p.unit}</td>
                  <td className="p-3">{p.minStock} {p.unit}</td>
                  <td className="p-3">{p.stock <= 0 ? "Habis" : "Menipis"}</td>
                </tr>
              ))}
              {!lowStock.length && <tr><td colSpan={5} className="p-6 text-center text-gray-500">Semua stok produk berada di atas batas minimum.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <div className="mb-3">
          <h2 className="text-xl font-semibold">Riwayat perubahan stok</h2>
          <p className="text-sm text-gray-500">Catatan penambahan dan pengurangan stok terbaru.</p>
        </div>
        <div className="overflow-x-auto border border-gray-700">
          <table className="w-full text-left">
            <thead className="border-b border-gray-700">
              <tr>{["Waktu", "Produk", "Perubahan", "Catatan"].map(label =>
                <th key={label} className="p-3 whitespace-nowrap">{label}</th>)}</tr>
            </thead>
            <tbody>
              {recentLogs.map(log => (
                <tr key={log.id} className="border-b border-gray-800">
                  <td className="p-3 whitespace-nowrap">{date(log.date)}</td>
                  <td className="p-3">{log.name}</td>
                  <td className={`p-3 font-semibold ${log.change > 0 ? "text-green-500" : "text-red-500"}`}>
                    {log.change > 0 ? "+" : ""}{log.change} pcs
                  </td>
                  <td className="p-3">{log.note}</td>
                </tr>
              ))}
              {!recentLogs.length && <tr><td colSpan={4} className="p-6 text-center text-gray-500">Belum ada perubahan stok. Catatan akan muncul setelah stok produk diperbarui.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export default Overview;
