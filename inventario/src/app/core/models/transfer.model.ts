export type TransferStatus = 'requested' | 'approved' | 'in_transit' | 'completed' | 'cancelled';

export interface Transfer {
  id: string;
  productId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  status: TransferStatus;
  createdAt: string;
  updatedAt: string;
}
