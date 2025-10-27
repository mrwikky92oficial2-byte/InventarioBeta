import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStoreService } from '../../core/services/data-store.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-purchases-page',
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
  <div class="header">
    <h2>Compras</h2>
    <span class="spacer"></span>
  </div>

  <mat-card class="form-card">
    <h3>Orden de compra</h3>
    <form (ngSubmit)="create()" class="grid">
      <mat-form-field appearance="outline">
        <mat-label>Recibe en</mat-label>
        <mat-select [(ngModel)]="form.locationId" name="locationId" required>
          <mat-option *ngFor="let l of store.locations()" [value]="l.id">{{l.name}}</mat-option>
        </mat-select>
      </mat-form-field>
      <div class="col-2 rows">
        <div class="row" *ngFor="let line of form.lines; let i = index">
          <mat-form-field appearance="outline" style="min-width: 220px;">
            <mat-label>Producto</mat-label>
            <mat-select [(ngModel)]="line.productId" name="productId{{i}}" required>
              <mat-option *ngFor="let p of store.products()" [value]="p.id">{{p.sku}} - {{p.name}}</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Cantidad</mat-label>
            <input matInput type="number" [(ngModel)]="line.quantity" name="quantity{{i}}" min="1" required />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Precio unitario</mat-label>
            <input matInput type="number" [(ngModel)]="line.unitPrice" name="unitPrice{{i}}" min="0" required />
          </mat-form-field>
          <button mat-icon-button color="warn" type="button" (click)="removeLine(i)"><mat-icon>delete</mat-icon></button>
        </div>
        <button mat-stroked-button type="button" (click)="addLine()"><mat-icon>add</mat-icon> Añadir línea</button>
      </div>
      <div class="actions col-2">
        <span class="spacer"></span>
        <button mat-flat-button color="primary" type="submit"><mat-icon>shopping_bag</mat-icon> Crear</button>
      </div>
    </form>
  </mat-card>

  <mat-card>
    <h3>Órdenes</h3>
    <div class="table-wrap">
      <table mat-table [dataSource]="rows()" class="mat-elevation-z1">
        <ng-container matColumnDef="id">
          <th mat-header-cell *matHeaderCellDef> ID </th>
          <td mat-cell *matCellDef="let r"> {{r.id}} </td>
        </ng-container>
        <ng-container matColumnDef="location">
          <th mat-header-cell *matHeaderCellDef> Ubicación </th>
          <td mat-cell *matCellDef="let r"> {{r.location}} </td>
        </ng-container>
        <ng-container matColumnDef="lines">
          <th mat-header-cell *matHeaderCellDef> Líneas </th>
          <td mat-cell *matCellDef="let r"> {{r.lines}} </td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef> Estado </th>
          <td mat-cell *matCellDef="let r"> {{r.status}} </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef> Acciones </th>
          <td mat-cell *matCellDef="let r">
            <button mat-button color="primary" (click)="receive(r.id)" [disabled]="r.status==='received' || r.status==='cancelled'">Recepcionar</button>
            <button mat-button color="warn" (click)="cancel(r.id)" [disabled]="r.status==='received' || r.status==='cancelled'">Cancelar</button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
    </div>
  </mat-card>
  `,
  styles: [
    `.header{display:flex;align-items:center;margin:8px 0 16px}`,
    `.form-card{margin-bottom:16px}`,
    `.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}`,
    `.col-2{grid-column:1/-1}`,
    `.rows{display:flex;flex-direction:column;gap:12px}`,
    `.row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}`,
  ]
})
export class PurchasesPage {
  store = inject(DataStoreService);
  displayedColumns = ['id','location','lines','status','actions'];

  form = { locationId: '', lines: [{ productId: '', quantity: 1, unitPrice: 0 }] };

  addLine() { this.form.lines.push({ productId: '', quantity: 1, unitPrice: 0 }); }
  removeLine(i: number) { this.form.lines.splice(i, 1); }

  create() {
    if (!this.form.locationId || this.form.lines.length === 0) return;
    const lines = this.form.lines.filter(l => l.productId && l.quantity > 0);
    if (lines.length === 0) return;
    this.store.createPurchaseOrder(this.form.locationId, lines);
    this.form = { locationId: '', lines: [{ productId: '', quantity: 1, unitPrice: 0 }] };
  }

  rows = computed(() => {
    const locations = new Map(this.store.locations().map(l => [l.id, l.name]));
    const products = new Map(this.store.products().map(p => [p.id, p.name]));
    return this.store.purchases().map(po => ({
      id: po.id,
      location: locations.get(po.locationId) || po.locationId,
      lines: po.lines.map(l => `${products.get(l.productId) || l.productId} x ${l.quantity}`).join(', '),
      status: po.status
    }));
  });

  receive(id: string) { this.store.receivePurchaseOrder(id); }
  cancel(id: string) { this.store.cancelPurchaseOrder(id); }
}
