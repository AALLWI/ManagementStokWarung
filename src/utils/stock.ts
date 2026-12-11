import type { StockBatch } from "../types";

export const localDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const sellableStock = (batches: StockBatch[], productId: string) => {
  const today = localDateKey();
  return batches.reduce((total, batch) =>
    batch.productId === productId && (!batch.expiryDate || batch.expiryDate >= today)
      ? total + batch.quantity
      : total, 0);
};
