import { HiOutlineMoon, HiOutlineSun, HiOutlineBell, HiOutlineMenu, HiOutlineSearch } from "react-icons/hi";
import { HiOutlineBuildingStorefront } from "react-icons/hi2";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { setSidebar } from "../features/dashboard/dashboardSlice";
import { toggleDarkMode } from "../features/darkMode/darkModeSlice";
import { readAll } from "../features/shop/shopSlice";

const Header = () => {
  const dispatch = useAppDispatch();
  const nav = useNavigate();
  const { darkMode } = useAppSelector(s => s.darkMode);
  const notices = useAppSelector(s => s.shop.notices);
  const [open, setOpen] = useState<"" | "bell">("");
  const [q, setQ] = useState("");
  const unread = notices.filter(n => !n.read).length;
  const ic = "text-xl dark:text-whiteSecondary text-blackPrimary";
  const toggle = () => setOpen(open === "bell" ? "" : "bell");
  const panel = "absolute right-0 top-10 z-40 w-80 border border-gray-700 dark:bg-blackPrimary bg-white dark:text-whiteSecondary shadow-lg";

  return (
    <header className="dark:bg-blackPrimary bg-whiteSecondary" onKeyDown={e => e.key === "Escape" && setOpen("")}>
      <div className="flex justify-between items-center gap-4 px-9 py-5 max-[400px]:px-4">
        <button aria-label="Buka menu" className="xl:hidden" onClick={() => dispatch(setSidebar())}><HiOutlineMenu className="text-2xl dark:text-whiteSecondary" /></button>
        <Link to="/" aria-label="Ringkasan Stok"><HiOutlineBuildingStorefront className="text-4xl dark:text-whiteSecondary text-blackPrimary" /></Link>
        <form className="relative flex-1 max-w-[600px] max-md:hidden" onSubmit={e => { e.preventDefault(); nav(`/products?q=${encodeURIComponent(q)}`) }}>
          <HiOutlineSearch className="absolute top-4 left-3 text-xl text-gray-500" />
          <input aria-label="Cari produk" value={q} onChange={e => setQ(e.target.value)} placeholder="Cari barang, mis. beras, rokok"
            className="w-full h-[50px] dark:bg-blackPrimary bg-white border border-gray-700 indent-11 outline-0 dark:text-whiteSecondary focus:border-gray-500" />
        </form>
        <div className="flex gap-4 items-center relative">
          <button aria-label="Ganti tema" onClick={() => dispatch(toggleDarkMode())}>{darkMode ? <HiOutlineSun className={ic} /> : <HiOutlineMoon className={ic} />}</button>
          <button aria-label={`Notifikasi, ${unread} belum dibaca`} className="relative" onClick={toggle}>
            <HiOutlineBell className={ic} />
            {unread > 0 && <span className="absolute -top-2 -right-2 text-[10px] bg-red-600 text-white rounded-full px-1.5">{unread}</span>}
          </button>
          {open === "bell" && <div className={panel}>
            <div className="flex justify-between p-3 border-b border-gray-700"><b>Notifikasi</b>
              <button className="text-sm underline" onClick={() => dispatch(readAll())}>Tandai sudah dibaca</button></div>
            <ul className="max-h-80 overflow-auto">{notices.length ? notices.map(n => (
              <li key={n.id} className={`p-3 text-sm border-b border-gray-800 ${n.read ? "opacity-60" : ""}`}>{n.text}
                <div className="text-xs text-gray-500">{new Date(n.date).toLocaleString("id-ID")}</div></li>))
              : <li className="p-3 text-sm text-gray-500">Belum ada notifikasi.</li>}</ul>
          </div>}
        </div>
      </div>
    </header>
  );
};
export default Header;
