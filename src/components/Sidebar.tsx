import { NavLink } from "react-router-dom";
import { HiOutlineHome, HiOutlineX, HiOutlineChevronDoubleLeft, HiOutlineClock, HiOutlineShoppingCart } from "react-icons/hi";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { setSidebar } from "../features/dashboard/dashboardSlice";

const NAV = [["/", "Ringkasan Stok", HiOutlineHome], ["/products", "Produk & Stok", HiOutlineShoppingBag],
  ["/sales", "Penjualan", HiOutlineShoppingCart], ["/expirations", "Kedaluwarsa", HiOutlineClock]] as const;

const Sidebar = () => {
  const { isSidebarOpen } = useAppSelector(s => s.dashboard);
  const dispatch = useAppDispatch();
  const [mini, setMini] = useState(false);
  const link = ({ isActive }: { isActive: boolean }) => `flex items-center gap-4 py-4 px-6 max-xl:py-3 cursor-pointer transition-colors ${isActive
    ? "bg-white text-blackPrimary dark:bg-whiteSecondary dark:text-blackPrimary"
    : "bg-whiteSecondary text-blackPrimary hover:bg-white dark:bg-blackPrimary dark:text-whiteSecondary dark:hover:bg-blackSecondary"}`;
  return (
    <aside className={`${mini ? "xl:w-20" : "xl:w-72"} w-72 h-screen shrink-0 dark:bg-blackPrimary bg-whiteSecondary pt-6 xl:sticky xl:top-0 max-xl:fixed max-xl:top-0 max-xl:z-30 transition-all ${isSidebarOpen ? "max-xl:translate-x-0" : "max-xl:-translate-x-full"}`}>
      <div className="flex justify-end px-2 mb-2">
        <button aria-label="Tutup menu" className="xl:hidden p-2 dark:text-whiteSecondary" onClick={() => dispatch(setSidebar())}><HiOutlineX className="text-2xl" /></button>
        <button aria-label={mini ? "Perbesar sidebar" : "Perkecil sidebar"} className="max-xl:hidden p-2 dark:text-whiteSecondary" onClick={() => setMini(!mini)}>
          <HiOutlineChevronDoubleLeft className={`text-xl transition-transform ${mini ? "rotate-180" : ""}`} />
        </button>
      </div>
      <nav>{NAV.map(([to, label, Icon]) => (
        <NavLink key={to} to={to} end={to === "/"} className={link} title={label}
          onClick={() => window.innerWidth < 1280 && dispatch(setSidebar())}>
          <Icon className="text-xl shrink-0" /><span className={`text-lg ${mini ? "xl:hidden" : ""}`}>{label}</span>
        </NavLink>))}
      </nav>
    </aside>
  );
};
export default Sidebar;
