export type PurchaseStatus = 'draft' | 'ordered' | 'received' | 'cancelled';

export interface PurchaseOrderLine {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface PurchaseOrder {
  id: string;
  locationId: string; // receiving location
  lines: PurchaseOrderLine[];
  status: PurchaseStatus;
  createdAt: string;
  updatedAt: string;
}
