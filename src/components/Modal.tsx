import { ReactNode } from "react";
const Modal = ({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) => (
  <div className="fixed inset-0 z-40 bg-black/60 grid place-items-center p-4" onClick={onClose} onKeyDown={e => e.key === "Escape" && onClose()}>
    <div role="dialog" aria-label={title} className="w-full max-w-2xl max-h-[90vh] overflow-auto dark:bg-blackPrimary bg-white border border-gray-700 p-6 dark:text-whiteSecondary" onClick={e => e.stopPropagation()}>
      <div className="flex justify-between mb-4"><h2 className="text-2xl font-bold">{title}</h2><button onClick={onClose} aria-label="Tutup">✕</button></div>
      {children}
    </div>
  </div>
);
export default Modal;
