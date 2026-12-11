import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { HiOutlinePencil, HiOutlineTrash, HiOutlineEye, HiOutlineCube } from "react-icons/hi";
import { useAppDispatch, useAppSelector } from "../hooks";
import { adjustStock, clearProductsForTrial, deleteProduct, saveProduct } from "../features/shop/shopSlice";
import { pushToast } from "../features/shop/toastSlice";
import Modal from "../components/Modal";
import ProductForm from "../components/ProductForm";
import { formatWeight, rupiah } from "../utils/format";
import type { Product } from "../types";

const level = (p: Product) => p.stock <= 0 ? "text-red-500" : p.stock <= p.minStock ? "text-yellow-500" : "text-green-500";
const inp = "h-11 dark:bg-blackPrimary bg-white border border-gray-700 px-3 outline-0";

const Products = () => {
  const dispatch = useAppDispatch();
  const { products, categories } = useAppSelector(s => s.shop);
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const [cat, setCat] = useState(""), [min, setMin] = useState(""), [max, setMax] = useState("");
  const [sort, setSort] = useState("new"), [page, setPage] = useState(1), [per, setPer] = useState(5);
  const [modal, setModal] = useState<{ mode: "add" | "edit" | "view" | "delete" | "stock" | "reset"; p?: Product } | null>(null);
  const [stockChange, setStockChange] = useState("");
  const [stockNote, setStockNote] = useState("");
  const [stockExpiryDate, setStockExpiryDate] = useState("");
  const [stockError, setStockError] = useState("");
  const catName = (id: string) => categories.find(c => c.id === id)?.name ?? "—";

  const rows = useMemo(() => {
    const r = products.filter(p => p.name.toLowerCase().includes(q.toLowerCase()) && (!cat || p.categoryId === cat)
      && (!min || p.price >= +min) && (!max || p.price <= +max));
    const by: Record<string, (a: Product, b: Product) => number> = { new: (a, b) => b.createdAt.localeCompare(a.createdAt),
      name: (a, b) => a.name.localeCompare(b.name), priceAsc: (a, b) => a.price - b.price, priceDesc: (a, b) => b.price - a.price, stock: (a, b) => a.stock - b.stock };
    return r.sort(by[sort]);
  }, [products, q, cat, min, max, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / per)), cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * per, cur * per);
  const totalStock = products.reduce((total, p) => total + p.stock, 0);
  const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= p.minStock).length;
  const outStockCount = products.filter(p => p.stock <= 0).length;
  const openStock = (p: Product) => {
    setStockChange("");
    setStockNote("");
    setStockExpiryDate("");
    setStockError("");
    setModal({ mode: "stock", p });
  };
  const submitStock = () => {
    if (!modal?.p) return;
    const change = Number(stockChange);
    if (!Number.isInteger(change) || change === 0) {
      setStockError("Masukkan perubahan stok dalam bilangan pcs selain nol");
      return;
    }
    if (modal.p.stock + change < 0) {
      setStockError("Stok keluar tidak boleh melebihi stok tersedia");
      return;
    }
    dispatch(adjustStock({
      id: modal.p.id,
      change,
      note: stockNote.trim() || (change > 0 ? "Penambahan stok" : "Pengurangan stok"),
      expiryDate: change > 0 ? stockExpiryDate : undefined,
    }));
    dispatch(pushToast(change > 0 ? "Stok ditambahkan" : "Stok dikurangi"));
    setModal(null);
  };
  const clearProducts = () => {
    dispatch(clearProductsForTrial());
    setParams({});
    setCat("");
    setMin("");
    setMax("");
    setSort("new");
    setPage(1);
    setPer(5);
    setModal(null);
    dispatch(pushToast("Daftar produk dikosongkan untuk uji coba"));
  };
  const exportCsv = () => {
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      ["Nama", "Kategori", "Satuan stok", "Berat per pcs (kg)", "Berat total stok (kg)", "Harga modal", "Harga jual", "Stok", "Minimum stok"].map(escape).join(","),
      ...rows.map(p => [p.name, catName(p.categoryId), p.unit, p.weightKg, p.weightKg * p.stock, p.cost, p.price, p.stock, p.minStock].map(escape).join(",")),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "produk-warung.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (<>
    <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
      <h1 className="text-3xl font-bold">Produk</h1>
      <div className="flex gap-2">
        <button className="h-11 px-4 border border-gray-600 hover:border-gray-400" onClick={exportCsv}>Ekspor CSV</button>
        <button className="h-11 px-5 bg-white text-blackPrimary dark:bg-whiteSecondary font-semibold hover:opacity-90" onClick={() => setModal({ mode: "add" })}>Tambah produk</button>
      </div>
    </div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
      {[["Total produk", products.length], ["Total stok (pcs)", totalStock], ["Stok menipis", lowStockCount], ["Stok habis", outStockCount]].map(([label, value]) =>
        <div key={String(label)} className="border border-gray-700 p-4">
          <div className="text-sm text-gray-500">{label}</div><div className="text-2xl font-bold mt-1">{value}</div>
        </div>)}
    </div>
    <div className="flex flex-wrap gap-3 mb-4">
      <input aria-label="Cari" className={inp} placeholder="Cari nama produk" value={q} onChange={e => { setParams(e.target.value ? { q: e.target.value } : {}); setPage(1) }} />
      <select aria-label="Kategori" className={inp} value={cat} onChange={e => { setCat(e.target.value); setPage(1) }}>
        <option value="">Semua kategori</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <input aria-label="Harga minimum" type="number" className={inp + " w-36"} placeholder="Harga min" value={min} onChange={e => { setMin(e.target.value); setPage(1) }} />
      <input aria-label="Harga maksimum" type="number" className={inp + " w-36"} placeholder="Harga maks" value={max} onChange={e => { setMax(e.target.value); setPage(1) }} />
      <select aria-label="Urutkan" className={inp} value={sort} onChange={e => setSort(e.target.value)}>
        <option value="new">Terbaru</option><option value="name">Nama A–Z</option><option value="priceAsc">Harga termurah</option>
        <option value="priceDesc">Harga termahal</option><option value="stock">Stok terkecil</option></select>
    </div>
    <div className="overflow-x-auto border border-gray-700">
      <table className="w-full text-left"><thead className="border-b border-gray-700"><tr>
        {["Gambar", "Nama produk", "Kategori", "Harga", "Stok", "Berat/pcs", "Total berat", "Aksi"].map(h => <th key={h} className="p-3 whitespace-nowrap">{h}</th>)}</tr></thead>
        <tbody>{shown.map(p => (
          <tr key={p.id} className="border-b border-gray-800 hover:bg-white/5">
            <td className="p-3">{p.image ? <img src={p.image} alt={p.name} className="w-12 h-12 object-cover" /> : <div className="w-12 h-12 bg-gray-700" />}</td>
            <td className="p-3">{p.name}</td><td className="p-3">{catName(p.categoryId)}</td>
            <td className="p-3 whitespace-nowrap">{rupiah(p.price)}</td><td className={`p-3 font-semibold ${level(p)}`}>{p.stock} <span className="font-normal text-gray-500">{p.unit}</span></td>
            <td className="p-3 whitespace-nowrap">{p.weightKg > 0 ? formatWeight(p.weightKg) : "Belum diisi"}</td>
            <td className="p-3 whitespace-nowrap">{p.weightKg > 0 ? formatWeight(p.stock * p.weightKg) : "—"}</td>
            <td className="p-3"><div className="flex gap-2">
              <button aria-label={`Detail ${p.name}`} className="p-2 border border-gray-600 hover:border-gray-400" onClick={() => setModal({ mode: "view", p })}><HiOutlineEye /></button>
              <button aria-label={`Atur stok ${p.name}`} className="p-2 border border-gray-600 hover:border-gray-400" onClick={() => openStock(p)}><HiOutlineCube /></button>
              <button aria-label={`Edit ${p.name}`} className="p-2 border border-gray-600 hover:border-gray-400" onClick={() => setModal({ mode: "edit", p })}><HiOutlinePencil /></button>
              <button aria-label={`Hapus ${p.name}`} className="p-2 border border-gray-600 hover:border-red-500" onClick={() => setModal({ mode: "delete", p })}><HiOutlineTrash /></button>
            </div></td>
          </tr>))}
          {!shown.length && <tr><td colSpan={8} className="p-6 text-center text-gray-500">Tidak ada produk yang cocok. Ubah filter atau tambah produk baru.</td></tr>}
        </tbody></table>
    </div>
    <div className="flex justify-between items-center flex-wrap gap-3 mt-4">
      <label>Baris per halaman <select className={inp + " ml-2"} value={per} onChange={e => { setPer(+e.target.value); setPage(1) }}>
        {[5, 10, 20].map(n => <option key={n}>{n}</option>)}</select></label>
      <div className="flex gap-2 items-center">
        <button className="px-3 h-10 border border-gray-600 disabled:opacity-40" disabled={cur === 1} onClick={() => setPage(cur - 1)}>Sebelumnya</button>
        <span>{cur} / {pages}</span>
        <button className="px-3 h-10 border border-gray-600 disabled:opacity-40" disabled={cur === pages} onClick={() => setPage(cur + 1)}>Berikutnya</button>
      </div>
    </div>
    {import.meta.env.DEV && <details className="mt-10 border-t border-dashed border-gray-600 pt-4">
      <summary className="cursor-pointer select-none text-sm text-gray-500">Alat pengembang</summary>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">Kosongkan produk dan riwayat stok untuk menguji aplikasi dari awal.</p>
        <button className="h-10 px-4 border border-red-500 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
          onClick={() => setModal({ mode: "reset" })}>Kosongkan data uji coba</button>
      </div>
    </details>}

    {modal && (modal.mode === "add" || modal.mode === "edit") &&
      <Modal title={modal.mode === "add" ? "Tambah produk" : "Edit produk"} onClose={() => setModal(null)}>
        <ProductForm initial={modal.p} onSave={(p, initialExpiryDate) => {
          dispatch(saveProduct({ product: p, initialExpiryDate }));
          dispatch(pushToast(modal.mode === "add" ? "Produk ditambahkan" : "Produk disimpan"));
          setModal(null);
        }} />
      </Modal>}
    {modal?.mode === "view" && modal.p && <Modal title={modal.p.name} onClose={() => setModal(null)}>
      {modal.p.image && <img src={modal.p.image} alt={modal.p.name} className="w-40 h-40 object-cover mb-4" />}
      <dl className="grid grid-cols-2 gap-2">{([["Satuan", "pcs"], ["Kategori", catName(modal.p.categoryId)], ["Berat per pcs", modal.p.weightKg > 0 ? formatWeight(modal.p.weightKg) : "Belum diisi"],
        ["Total berat stok", modal.p.weightKg > 0 ? formatWeight(modal.p.weightKg * modal.p.stock) : "—"], ["Harga modal", rupiah(modal.p.cost)],
        ["Harga jual", rupiah(modal.p.price)], ["Stok (pcs)", modal.p.stock], ["Minimum stok (pcs)", modal.p.minStock]] as const)
        .map(([k, v]) => <div key={k}><dt className="text-gray-500 text-sm">{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="mt-4">{modal.p.description || "Belum ada deskripsi."}</p>
    </Modal>}
    {modal?.mode === "stock" && modal.p && <Modal title={`Atur stok: ${modal.p.name}`} onClose={() => setModal(null)}>
      <div className="mb-5">
        <p className="text-gray-500">Stok saat ini</p>
        <p className="text-3xl font-bold">{modal.p.stock} <span className="text-base font-normal text-gray-500">{modal.p.unit}</span></p>
        <p className="text-sm text-gray-500 mt-2">Berat per pcs: {modal.p.weightKg > 0 ? formatWeight(modal.p.weightKg) : "belum diisi"}</p>
        <p className="text-sm text-gray-500">Berat total stok: {modal.p.weightKg > 0 ? formatWeight(modal.p.stock * modal.p.weightKg) : "belum dihitung"}</p>
      </div>
      <label className="block mb-4">Perubahan stok (pcs)
        <input type="number" step="1" className={inp + " block mt-1"} value={stockChange} placeholder="Contoh: 10 atau -5"
          onChange={e => { setStockChange(e.target.value); setStockError("") }} />
        <span className="text-sm text-gray-500">Angka positif menambah stok, angka negatif mengurangi.</span>
      </label>
      {Number(stockChange) > 0 && <label className="block mb-4">Tanggal kedaluwarsa batch (opsional)
        <input type="date" className={inp + " block mt-1"} value={stockExpiryDate} onChange={e => setStockExpiryDate(e.target.value)} />
      </label>}
      <label className="block mb-4">Catatan
        <input className={inp + " block mt-1"} value={stockNote} placeholder="Opsional" onChange={e => setStockNote(e.target.value)} />
      </label>
      {stockError && <p className="text-red-500 mb-4">{stockError}</p>}
      <div className="flex gap-3 justify-end">
        <button className="px-4 h-10 border border-gray-600" onClick={() => setModal(null)}>Batal</button>
        <button className="px-4 h-10 bg-white text-blackPrimary dark:bg-whiteSecondary font-semibold" onClick={submitStock}>Simpan stok</button>
      </div>
    </Modal>}
    {modal?.mode === "delete" && modal.p && <Modal title="Hapus produk?" onClose={() => setModal(null)}>
      <p className="mb-6">{modal.p.name} akan dihapus permanen.</p>
      <div className="flex gap-3 justify-end"><button className="px-4 h-10 border border-gray-600" onClick={() => setModal(null)}>Batal</button>
        <button className="px-4 h-10 bg-red-600 text-white hover:bg-red-500" onClick={() => { dispatch(deleteProduct(modal.p!.id)); dispatch(pushToast("Produk dihapus")); setModal(null) }}>Hapus</button></div>
    </Modal>}
    {import.meta.env.DEV && modal?.mode === "reset" && <Modal title="Kosongkan semua produk?" onClose={() => setModal(null)}>
      <p className="mb-6">Semua produk, batch stok, riwayat penjualan, perubahan stok, dan notifikasi akan dihapus agar uji coba dimulai dari nol. Kategori tetap tersedia. Tindakan ini tidak dapat dibatalkan.</p>
      <div className="flex gap-3 justify-end">
        <button className="px-4 h-10 border border-gray-600" onClick={() => setModal(null)}>Batal</button>
        <button className="px-4 h-10 bg-red-600 text-white hover:bg-red-500" onClick={clearProducts}>Kosongkan produk</button>
      </div>
    </Modal>}
  </>);
};
export default Products;
