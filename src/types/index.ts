export interface Category { id: string; name: string; description: string; image: string }
export interface Product { id: string; name: string; unit: "pcs"; weightKg: number; categoryId: string; description: string; cost: number; price: number; stock: number; minStock: number; image: string; createdAt: string }
export interface StockLog { id: string; productId: string; name: string; before: number; change: number; after: number; type: "Stock In" | "Stock Out"; note: string; date: string }
export interface StockBatch { id: string; productId: string; quantity: number; expiryDate: string; receivedAt: string }
export interface Sale { id: string; productId: string; productName: string; quantity: number; unitPrice: number; total: number; date: string }
export interface Notice { id: string; text: string; date: string; read: boolean }
export interface Toast { id: string; text: string; kind: "success" | "error" }
