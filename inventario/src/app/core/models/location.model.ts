export type LocationType = 'store' | 'warehouse';

export interface Location {
  id: string;
  code: string;
  name: string;
  type: LocationType;
  address?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}
