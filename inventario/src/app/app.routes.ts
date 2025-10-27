import { Routes } from '@angular/router';
import { Component } from '@angular/core';
import { DashboardPage } from './features/dashboard/dashboard.page';
import { ProductsPage } from './features/products/products.page';
import { LocationsPage } from './features/locations/locations.page';
import { InventoryPage } from './features/inventory/inventory.page';
import { TransfersPage } from './features/transfers/transfers.page';
import { PurchasesPage } from './features/purchases/purchases.page';
import { ReceptionsPage } from './features/receptions/receptions.page';

@Component({
  selector: 'app-page-shell',
  standalone: true,
  template: `
    <div class="page-header">
      <h2>{{ title }}</h2>
      <p class="subtitle">{{ subtitle }}</p>
    </div>
    <ng-content></ng-content>
  `,
  styles: [
    `.page-header{margin-bottom:16px} h2{margin:0;font-weight:600} .subtitle{margin:4px 0 0;color:#666}`
  ]
})
export class PageShell {
  title = '';
  subtitle = '';
}

@Component({ standalone: true, template: `<h2>Recepciones</h2>` })
export class RecepcionesPage {}

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardPage },
  { path: 'productos', component: ProductsPage },
  { path: 'ubicaciones', component: LocationsPage },
  { path: 'inventario', component: InventoryPage },
  { path: 'transferencias', component: TransfersPage },
  { path: 'compras', component: PurchasesPage },
  { path: 'recepciones', component: ReceptionsPage },
  { path: '**', redirectTo: 'dashboard' }
];
