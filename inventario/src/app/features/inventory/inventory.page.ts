import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStoreService } from '../../core/services/data-store.service';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-inventory-page',
  imports: [CommonModule, FormsModule, MatCardModule, MatTableModule, MatChipsModule, MatIconModule, MatFormFieldModule, MatSelectModule],
  template: `
  <div class="header">
    <h2>Inventario</h2>
    <span class="spacer"></span>
  </div>

  <mat-card>
    <div class="toolbar">
      <mat-form-field appearance="outline" style="width: 280px;">
        <mat-label>Ubicación</mat-label>
        <mat-select [(ngModel)]="locationId">
          <mat-option [value]="''">Todas</mat-option>
          <mat-option *ngFor="let l of store.locations()" [value]="l.id">{{l.name}}</mat-option>
        </mat-select>
      </mat-form-field>
    </div>

    <div class="table-wrap">
      <table mat-table [dataSource]="rows()" class="mat-elevation-z1">
        <ng-container matColumnDef="sku">
          <th mat-header-cell *matHeaderCellDef> SKU </th>
          <td mat-cell *matCellDef="let row"> {{row.sku}} </td>
        </ng-container>
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef> Producto </th>
          <td mat-cell *matCellDef="let row"> {{row.name}} </td>
        </ng-container>
        <ng-container matColumnDef="stock">
          <th mat-header-cell *matHeaderCellDef> Stock </th>
          <td mat-cell *matCellDef="let row">
            <span [ngClass]="{'low': row.total < row.minQty}">{{row.total}}</span>
            <mat-chip-set>
              <mat-chip *ngFor="let x of row.byLocation">{{x.name}}: {{x.qty}}</mat-chip>
            </mat-chip-set>
          </td>
        </ng-container>
        <ng-container matColumnDef="minmax">
          <th mat-header-cell *matHeaderCellDef> Min/Máx </th>
          <td mat-cell *matCellDef="let row"> {{row.minQty}} / {{row.maxQty}} </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
    </div>
  </mat-card>
  `,
  styles: [
    `.header{display:flex;align-items:center;margin:8px 0 16px}`,
    `.toolbar{display:flex;gap:16px;align-items:center;margin:8px 0}`,
    `.table-wrap{overflow:auto}`,
    `.low{color:#c62828;font-weight:600}`
  ]
})
export class InventoryPage {
  store = inject(DataStoreService);
  displayedColumns = ['sku','name','stock','minmax'];
  locationId = '';

  rows = computed(() => {
    const products = this.store.products();
    const locations = this.store.locations();
    const inv = this.store.inventory();
    return products.map(p => {
      const byLocation = locations
        .map(l => ({ id: l.id, name: l.name, qty: inv.filter(r => r.productId === p.id && (!this.locationId || r.locationId === this.locationId ? r.locationId === (this.locationId || r.locationId) : true)).filter(r => !this.locationId || r.locationId === this.locationId).reduce((s, r) => s + r.quantity, 0) }))
        .filter(x => x.qty > 0);
      const total = byLocation.reduce((s, x) => s + x.qty, 0);
      return { sku: p.sku, name: p.name, minQty: p.minQty, maxQty: p.maxQty, total, byLocation };
    });
  });
}
