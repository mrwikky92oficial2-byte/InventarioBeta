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
  selector: 'app-transfers-page',
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
  <div class="header">
    <h2>Transferencias</h2>
    <span class="spacer"></span>
  </div>

  <mat-card class="form-card">
    <h3>Solicitar transferencia</h3>
    <form (ngSubmit)="create()" class="grid">
      <mat-form-field appearance="outline">
        <mat-label>Producto</mat-label>
        <mat-select [(ngModel)]="form.productId" name="productId" required>
          <mat-option *ngFor="let p of store.products()" [value]="p.id">{{p.sku}} - {{p.name}}</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Desde</mat-label>
        <mat-select [(ngModel)]="form.fromLocationId" name="fromLocationId" required>
          <mat-option *ngFor="let l of store.locations()" [value]="l.id">{{l.name}}</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Hacia</mat-label>
        <mat-select [(ngModel)]="form.toLocationId" name="toLocationId" required>
          <mat-option *ngFor="let l of store.locations()" [value]="l.id">{{l.name}}</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Cantidad</mat-label>
        <input matInput type="number" [(ngModel)]="form.quantity" name="quantity" min="1" required />
      </mat-form-field>
      <div class="actions col-2">
        <span class="spacer"></span>
        <button mat-flat-button color="primary" type="submit"><mat-icon>send</mat-icon> Solicitar</button>
      </div>
    </form>
  </mat-card>

  <mat-card>
    <h3>Historial</h3>
    <div class="table-wrap">
      <table mat-table [dataSource]="rows()" class="mat-elevation-z1">
        <ng-container matColumnDef="product">
          <th mat-header-cell *matHeaderCellDef> Producto </th>
          <td mat-cell *matCellDef="let r"> {{r.product}} </td>
        </ng-container>
        <ng-container matColumnDef="from">
          <th mat-header-cell *matHeaderCellDef> Desde </th>
          <td mat-cell *matCellDef="let r"> {{r.from}} </td>
        </ng-container>
        <ng-container matColumnDef="to">
          <th mat-header-cell *matHeaderCellDef> Hacia </th>
          <td mat-cell *matCellDef="let r"> {{r.to}} </td>
        </ng-container>
        <ng-container matColumnDef="qty">
          <th mat-header-cell *matHeaderCellDef> Cantidad </th>
          <td mat-cell *matCellDef="let r"> {{r.quantity}} </td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef> Estado </th>
          <td mat-cell *matCellDef="let r"> {{r.status}} </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef> Acciones </th>
          <td mat-cell *matCellDef="let r">
            <button mat-button color="primary" (click)="complete(r.id)" [disabled]="r.status==='completed' || r.status==='cancelled'">Completar</button>
            <button mat-button color="warn" (click)="cancel(r.id)" [disabled]="r.status==='completed' || r.status==='cancelled'">Cancelar</button>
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
  ]
})
export class TransfersPage {
  store = inject(DataStoreService);
  displayedColumns = ['product','from','to','qty','status','actions'];

  form = { productId: '', fromLocationId: '', toLocationId: '', quantity: 1 };

  create() {
    if (!this.form.productId || !this.form.fromLocationId || !this.form.toLocationId || this.form.fromLocationId === this.form.toLocationId || this.form.quantity <= 0) return;
    this.store.createTransfer({ ...this.form });
    this.form = { productId: '', fromLocationId: '', toLocationId: '', quantity: 1 };
  }

  rows = computed(() => {
    const products = new Map(this.store.products().map(p => [p.id, `${p.sku} - ${p.name}`]));
    const locations = new Map(this.store.locations().map(l => [l.id, l.name]));
    return this.store.transfers().map(t => ({
      id: t.id,
      product: products.get(t.productId) || t.productId,
      from: locations.get(t.fromLocationId) || t.fromLocationId,
      to: locations.get(t.toLocationId) || t.toLocationId,
      quantity: t.quantity,
      status: t.status,
    }));
  });

  complete(id: string) { this.store.completeTransfer(id); }
  cancel(id: string) { this.store.cancelTransfer(id); }
}
