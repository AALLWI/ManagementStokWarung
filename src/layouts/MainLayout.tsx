import { Outlet } from "react-router-dom";
import { Header, Sidebar } from "../components";
import Toasts from "../components/Toasts";

const MainLayout = () => (
  <div className="flex dark:bg-blackPrimary bg-whiteSecondary min-h-screen">
    <Sidebar />
    <div className="flex-1 min-w-0 border-l border-blackSecondary">
      <Header />
      <main className="px-9 py-8 max-sm:px-4 dark:text-whiteSecondary text-blackPrimary"><Outlet /></main>
    </div>
    <Toasts />
  </div>
);
export default MainLayout;
