import { FormEvent, useState } from "react";
import type { Product } from "../types";
import { useAppSelector } from "../hooks";
import { readImage } from "../utils/format";

const empty: Product = { id: "", name: "", unit: "pcs", weightKg: 0, categoryId: "", description: "", cost: 0, price: 0, stock: 0, minStock: 5, image: "", createdAt: "" };
const inp = "w-full h-11 dark:bg-blackPrimary bg-white border border-gray-700 px-3 outline-0 focus:border-gray-400";

const ProductForm = ({ initial, onSave }: { initial?: Product; onSave: (p: Product, initialExpiryDate: string) => void }) => {
  const { products, categories } = useAppSelector(s => s.shop);
  const [f, setF] = useState<Product>(initial ?? { ...empty, categoryId: categories[0]?.id ?? "" });
  const [initialExpiryDate, setInitialExpiryDate] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof Product, v: string | number) => setF({ ...f, [k]: v });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!f.name.trim()) x.name = "Nama wajib diisi";
    else if (products.some(p => p.name.toLowerCase() === f.name.trim().toLowerCase() && p.id !== f.id)) x.name = "Nama produk sudah ada";
    if (!f.categoryId) x.categoryId = "Pilih kategori";
    if (f.cost <= 0) x.cost = "Harga modal harus > 0";
    if (f.price < f.cost) x.price = "Harga jual tidak boleh di bawah modal";
    if (!Number.isInteger(f.stock) || f.stock < 0) x.stock = "Stok pcs harus bilangan bulat ≥ 0";
    if (!Number.isInteger(f.minStock) || f.minStock < 0) x.minStock = "Batas minimum harus bilangan bulat ≥ 0";
    if (!Number.isFinite(f.weightKg) || f.weightKg < 0 || Number(f.weightKg.toFixed(3)) !== f.weightKg) x.weightKg = "Berat harus ≥ 0 dengan maksimal 3 angka desimal";
    setErr(x);
    if (!Object.keys(x).length) onSave({
      ...f,
      name: f.name.trim(),
      unit: "pcs",
      weightKg: Number(f.weightKg.toFixed(3)),
    }, initialExpiryDate);
  };
  const field = (k: keyof Product, label: string, type = "text") => (
    <label className="block">{label}
      <input type={type} className={inp} value={String(f[k])} min={0}
        onChange={e => set(k, type === "number" ? Number(e.target.value) : e.target.value)} />
      {err[k] && <span className="text-red-500 text-sm">{err[k]}</span>}
    </label>);
  const weightField = (
    <label className="block">Berat per pcs (kg)
      <input type="number" min={0} step="0.001" className={inp} value={f.weightKg}
        placeholder="Contoh: 0,5 untuk 500 gram"
        onChange={e => set("weightKg", Number(e.target.value))} />
      {err.weightKg && <span className="text-red-500 text-sm">{err.weightKg}</span>}
      <span className="text-sm text-gray-500">Isi 0 jika berat belum diketahui.</span>
    </label>
  );

  return (
    <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4" noValidate>
      {field("name", "Nama produk")}
      {weightField}
      <label>Kategori<select className={inp} value={f.categoryId} onChange={e => set("categoryId", e.target.value)}>
        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        {err.categoryId && <span className="text-red-500 text-sm">{err.categoryId}</span>}</label>
      {field("cost", "Harga modal", "number")}{field("price", "Harga jual", "number")}
      {!initial ? <>
        {field("stock", "Stok awal (pcs)", "number")}
        <label className="block">Tanggal kedaluwarsa stok awal (opsional)
          <input type="date" className={inp} value={initialExpiryDate} onChange={e => setInitialExpiryDate(e.target.value)} />
        </label>
      </> : <p className="self-center text-sm text-gray-500">Stok saat ini: {initial.stock} pcs. Gunakan aksi Atur stok untuk mengubah jumlah.</p>}
      {field("minStock", "Batas minimum stok (pcs)", "number")}
      <label className="sm:col-span-2">Deskripsi<textarea className={inp + " h-24 py-2"} value={f.description} onChange={e => set("description", e.target.value)} /></label>
      <label className="sm:col-span-2">Gambar produk
        <input type="file" accept="image/*" className="block mt-1" onChange={e => { const file = e.target.files?.[0]; if (file) readImage(file).then(src => set("image", src), m => setErr({ ...err, image: m })) }} />
        {err.image && <span className="text-red-500 text-sm">{err.image}</span>}
        {f.image && <img src={f.image} alt="Pratinjau" className="mt-2 w-24 h-24 object-cover" />}</label>
      <button className="sm:col-span-2 h-11 bg-white text-blackPrimary dark:bg-whiteSecondary font-semibold hover:opacity-90">Simpan produk</button>
    </form>
  );
};
export default ProductForm;
