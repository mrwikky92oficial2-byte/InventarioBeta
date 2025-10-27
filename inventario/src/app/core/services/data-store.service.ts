import { Injectable, computed, signal } from '@angular/core';
import { Product } from '../models/product.model';
import { Location } from '../models/location.model';
import { InventoryRecord } from '../models/inventory.model';
import { PurchaseOrder } from '../models/purchase.model';
import { Transfer } from '../models/transfer.model';

const LS_PRODUCTS = 'inv_products';
const LS_LOCATIONS = 'inv_locations';
const LS_INVENTORY = 'inv_inventory';
const LS_TRANSFERS = 'inv_transfers';
const LS_PURCHASES = 'inv_purchases';

function nowIso(): string { return new Date().toISOString(); }
function makeId(prefix: string): string { return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`; }

@Injectable({ providedIn: 'root' })
export class DataStoreService {
  // Signals for reactive state
  readonly products = signal<Product[]>([]);
  readonly locations = signal<Location[]>([]);
  readonly inventory = signal<InventoryRecord[]>([]);
  readonly transfers = signal<Transfer[]>([]);
  readonly purchases = signal<PurchaseOrder[]>([]);

  // Derived state
  readonly lowStockProductIds = computed(() => {
    const invByProduct = new Map<string, number>();
    for (const rec of this.inventory()) {
      invByProduct.set(rec.productId, (invByProduct.get(rec.productId) ?? 0) + rec.quantity);
    }
    return this.products()
      .filter(p => (invByProduct.get(p.id) ?? 0) < p.minQty)
      .map(p => p.id);
  });

  constructor() {
    this.loadFromStorage();
    if (this.products().length === 0) {
      this.seed();
    }
  }

  // Storage helpers
  private loadFromStorage(): void {
    try {
      const products = JSON.parse(localStorage.getItem(LS_PRODUCTS) || '[]');
      const locations = JSON.parse(localStorage.getItem(LS_LOCATIONS) || '[]');
      const inventory = JSON.parse(localStorage.getItem(LS_INVENTORY) || '[]');
      const transfers = JSON.parse(localStorage.getItem(LS_TRANSFERS) || '[]');
      const purchases = JSON.parse(localStorage.getItem(LS_PURCHASES) || '[]');
      this.products.set(products);
      this.locations.set(locations);
      this.inventory.set(inventory);
      this.transfers.set(transfers);
      this.purchases.set(purchases);
    } catch (e) {
      console.error('Failed to load data', e);
    }
  }

  private persistAll(): void {
    localStorage.setItem(LS_PRODUCTS, JSON.stringify(this.products()));
    localStorage.setItem(LS_LOCATIONS, JSON.stringify(this.locations()));
    localStorage.setItem(LS_INVENTORY, JSON.stringify(this.inventory()));
    localStorage.setItem(LS_TRANSFERS, JSON.stringify(this.transfers()));
    localStorage.setItem(LS_PURCHASES, JSON.stringify(this.purchases()));
  }

  // Seed demo data
  seed(): void {
    const createdAt = nowIso();
    const warehouse: Location = { id: makeId('loc'), code: 'CD-001', name: 'Bodega Central', type: 'warehouse', active: true, createdAt, updatedAt: createdAt };
    const store1: Location = { id: makeId('loc'), code: 'ST-001', name: 'Tienda Centro', type: 'store', active: true, createdAt, updatedAt: createdAt };
    const store2: Location = { id: makeId('loc'), code: 'ST-002', name: 'Tienda Norte', type: 'store', active: true, createdAt, updatedAt: createdAt };

    const prod1: Product = { id: makeId('prd'), sku: 'P-100', name: 'Polera Básica', minQty: 20, maxQty: 200, purchasePrice: 4000, salePrice: 9990, active: true, createdAt, updatedAt: createdAt };
    const prod2: Product = { id: makeId('prd'), sku: 'P-200', name: 'Pantalón Jeans', minQty: 10, maxQty: 150, purchasePrice: 12000, salePrice: 29990, active: true, createdAt, updatedAt: createdAt };
    const prod3: Product = { id: makeId('prd'), sku: 'P-300', name: 'Zapatillas Running', minQty: 15, maxQty: 120, purchasePrice: 25000, salePrice: 59990, active: true, createdAt, updatedAt: createdAt };
    const prod4: Product = { id: makeId('prd'), sku: 'P-400', name: 'Chaqueta Impermeable', minQty: 5, maxQty: 80, purchasePrice: 35000, salePrice: 89990, active: true, createdAt, updatedAt: createdAt };

    const inv: InventoryRecord[] = [
      { id: makeId('inv'), productId: prod1.id, locationId: warehouse.id, quantity: 100, updatedAt: createdAt },
      { id: makeId('inv'), productId: prod1.id, locationId: store1.id, quantity: 30, updatedAt: createdAt },
      { id: makeId('inv'), productId: prod2.id, locationId: warehouse.id, quantity: 60, updatedAt: createdAt },
      { id: makeId('inv'), productId: prod2.id, locationId: store1.id, quantity: 12, updatedAt: createdAt },
      { id: makeId('inv'), productId: prod3.id, locationId: warehouse.id, quantity: 25, updatedAt: createdAt },
      { id: makeId('inv'), productId: prod3.id, locationId: store2.id, quantity: 6, updatedAt: createdAt },
      { id: makeId('inv'), productId: prod4.id, locationId: warehouse.id, quantity: 15, updatedAt: createdAt },
    ];

    this.locations.set([warehouse, store1, store2]);
    this.products.set([prod1, prod2, prod3, prod4]);
    this.inventory.set(inv);
    this.transfers.set([]);
    this.purchases.set([]);
    this.persistAll();
  }

  // Products
  addProduct(data: Omit<Product, 'id'|'createdAt'|'updatedAt'>): Product {
    const product: Product = { ...data, id: makeId('prd'), createdAt: nowIso(), updatedAt: nowIso() };
    this.products.update(list => [product, ...list]);
    this.persistAll();
    return product;
  }

  updateProduct(id: string, changes: Partial<Product>): void {
    this.products.update(list => list.map(p => p.id === id ? { ...p, ...changes, updatedAt: nowIso() } : p));
    this.persistAll();
  }

  deleteProduct(id: string): void {
    this.products.update(list => list.filter(p => p.id !== id));
    // Also remove inventory records for this product
    this.inventory.update(list => list.filter(r => r.productId !== id));
    this.persistAll();
  }

  // Locations
  addLocation(data: Omit<Location, 'id'|'createdAt'|'updatedAt'>): Location {
    const loc: Location = { ...data, id: makeId('loc'), createdAt: nowIso(), updatedAt: nowIso() };
    this.locations.update(list => [loc, ...list]);
    this.persistAll();
    return loc;
  }

  updateLocation(id: string, changes: Partial<Location>): void {
    this.locations.update(list => list.map(l => l.id === id ? { ...l, ...changes, updatedAt: nowIso() } : l));
    this.persistAll();
  }

  deleteLocation(id: string): void {
    this.locations.update(list => list.filter(l => l.id !== id));
    this.inventory.update(list => list.filter(r => r.locationId !== id));
    this.persistAll();
  }

  // Inventory helpers
  getTotalStock(productId: string): number {
    return this.inventory().filter(r => r.productId === productId).reduce((s, r) => s + r.quantity, 0);
  }

  getStockAt(productId: string, locationId: string): number {
    return this.inventory().filter(r => r.productId === productId && r.locationId === locationId).reduce((s, r) => s + r.quantity, 0);
  }

  adjustStock(locationId: string, productId: string, delta: number): void {
    const list = this.inventory();
    const existingIndex = list.findIndex(r => r.productId === productId && r.locationId === locationId);
    const updatedAt = nowIso();
    if (existingIndex >= 0) {
      const rec = { ...list[existingIndex] };
      rec.quantity = Math.max(0, rec.quantity + delta);
      rec.updatedAt = updatedAt;
      const newList = [...list];
      newList[existingIndex] = rec;
      this.inventory.set(newList);
    } else {
      const rec: InventoryRecord = { id: makeId('inv'), productId, locationId, quantity: Math.max(0, delta), updatedAt };
      this.inventory.set([rec, ...list]);
    }
    this.persistAll();
  }

  // Transfers
  createTransfer(data: Omit<Transfer, 'id'|'status'|'createdAt'|'updatedAt'>): Transfer {
    const transfer: Transfer = { id: makeId('trf'), status: 'requested', createdAt: nowIso(), updatedAt: nowIso(), ...data };
    this.transfers.update(list => [transfer, ...list]);
    this.persistAll();
    return transfer;
  }

  setTransferStatus(id: string, status: Transfer['status']): void {
    this.transfers.update(list => list.map(t => t.id === id ? { ...t, status, updatedAt: nowIso() } : t));
    this.persistAll();
  }

  completeTransfer(id: string): void {
    const t = this.transfers().find(x => x.id === id);
    if (!t || t.status === 'completed' || t.status === 'cancelled') return;
    // Deduct from origin, add to destination
    this.adjustStock(t.fromLocationId, t.productId, -t.quantity);
    this.adjustStock(t.toLocationId, t.productId, t.quantity);
    this.setTransferStatus(id, 'completed');
  }

  cancelTransfer(id: string): void {
    this.setTransferStatus(id, 'cancelled');
  }

  // Purchases
  createPurchaseOrder(locationId: string, lines: { productId: string; quantity: number; unitPrice: number; }[]): PurchaseOrder {
    const po: PurchaseOrder = { id: makeId('po'), locationId, lines, status: 'ordered', createdAt: nowIso(), updatedAt: nowIso() };
    this.purchases.update(list => [po, ...list]);
    this.persistAll();
    return po;
  }

  receivePurchaseOrder(id: string): void {
    const po = this.purchases().find(x => x.id === id);
    if (!po || po.status === 'received' || po.status === 'cancelled') return;
    for (const line of po.lines) {
      this.adjustStock(po.locationId, line.productId, line.quantity);
      // Optionally update product purchase price
      this.updateProduct(line.productId, { purchasePrice: line.unitPrice });
    }
    this.purchases.update(list => list.map(x => x.id === id ? { ...x, status: 'received', updatedAt: nowIso() } : x));
    this.persistAll();
  }

  cancelPurchaseOrder(id: string): void {
    this.purchases.update(list => list.map(x => x.id === id ? { ...x, status: 'cancelled', updatedAt: nowIso() } : x));
    this.persistAll();
  }
}
