import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { dropToast } from "../features/shop/toastSlice";

const Toasts = () => {
  const toasts = useAppSelector(s => s.toast);
  const dispatch = useAppDispatch();
  useEffect(() => { const t = toasts.map(x => setTimeout(() => dispatch(dropToast(x.id)), 3000)); return () => t.forEach(clearTimeout) }, [toasts, dispatch]);
  return <div className="fixed bottom-4 right-4 z-50 space-y-2" role="status">{toasts.map(t => (
    <div key={t.id} className={`px-4 py-3 text-white shadow-lg ${t.kind === "error" ? "bg-red-600" : "bg-green-700"}`}>{t.text}</div>))}</div>;
};
export default Toasts;
