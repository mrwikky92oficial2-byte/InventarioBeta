export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  minQty: number;
  maxQty: number;
  purchasePrice: number;
  salePrice: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}
