import { Link } from "react-router-dom";
import { useAppSelector } from "../hooks";

const dayDifference = (date: string) => {
  if (!date) return null;
  const [year, month, day] = date.split("-").map(Number);
  const expiry = new Date(year, month - 1, day);
  const today = new Date();
  expiry.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return Math.ceil((expiry.getTime() - today.getTime()) / 864e5);
};

const Expirations = () => {
  const { batches, products } = useAppSelector(s => s.shop);
  const rows = batches
    .filter(batch => batch.quantity > 0)
    .flatMap(batch => {
      const product = products.find(p => p.id === batch.productId);
      return product ? [{ ...batch, productName: product.name, daysLeft: dayDifference(batch.expiryDate) }] : [];
    })
    .sort((a, b) => (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity));
  const expiredCount = rows.filter(row => row.daysLeft !== null && row.daysLeft < 0).length;
  const soonCount = rows.filter(row => row.daysLeft !== null && row.daysLeft >= 0 && row.daysLeft <= 30).length;
  const unknownCount = rows.filter(row => row.daysLeft === null).length;
  const dateLabel = (value: string) => value
    ? new Intl.DateTimeFormat("id-ID").format(new Date(`${value}T00:00:00`))
    : "Belum dicatat";
  const condition = (days: number | null) => {
    if (days === null) return { text: "Tanggal belum dicatat", color: "text-gray-500" };
    if (days < 0) return { text: "Sudah kedaluwarsa", color: "text-red-500" };
    if (days === 0) return { text: "Kedaluwarsa hari ini", color: "text-red-500" };
    if (days <= 7) return { text: `${days} hari lagi`, color: "text-red-500" };
    if (days <= 30) return { text: `${days} hari lagi`, color: "text-yellow-500" };
    return { text: "Masih aman", color: "text-green-500" };
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-3xl font-bold">Kedaluwarsa</h1>
          <p className="text-gray-500 mt-1">Pantau tanggal kedaluwarsa setiap batch stok.</p>
        </div>
        <Link to="/products" className="underline underline-offset-4">Tambah atau atur stok</Link>
      </div>

      <section className="grid sm:grid-cols-3 gap-4 mb-8" aria-label="Ringkasan kedaluwarsa">
        {[
          ["Sudah kedaluwarsa", expiredCount],
          ["Kedaluwarsa dalam 30 hari", soonCount],
          ["Tanggal belum dicatat", unknownCount],
        ].map(([label, value]) => (
          <article key={String(label)} className="border border-gray-700 p-5 dark:bg-blackPrimary bg-white">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold mt-2">{value} batch</p>
          </article>
        ))}
      </section>

      <p className="text-sm text-gray-500 mb-4">
        Saat penjualan, sistem menggunakan batch dengan tanggal kedaluwarsa terdekat. Stok yang sudah kedaluwarsa tidak dapat dijual.
      </p>
      <div className="overflow-x-auto border border-gray-700">
        <table className="w-full text-left">
          <thead className="border-b border-gray-700">
            <tr>{["Produk", "Sisa stok", "Tanggal kedaluwarsa", "Kondisi"].map(label =>
              <th key={label} className="p-3 whitespace-nowrap">{label}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(batch => {
              const status = condition(batch.daysLeft);
              return (
                <tr key={batch.id} className="border-b border-gray-800">
                  <td className="p-3">{batch.productName}</td>
                  <td className="p-3">{batch.quantity} pcs</td>
                  <td className="p-3 whitespace-nowrap">{dateLabel(batch.expiryDate)}</td>
                  <td className={`p-3 font-semibold ${status.color}`}>{status.text}</td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={4} className="p-6 text-center text-gray-500">Belum ada stok tercatat.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default Expirations;
