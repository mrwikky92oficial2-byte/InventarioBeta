import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStoreService } from '../../core/services/data-store.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-products-page',
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule, MatFormFieldModule, MatInputModule, MatDialogModule],
  template: `
  <div class="header">
    <h2>Productos</h2>
    <span class="spacer"></span>
    <button mat-flat-button color="primary" (click)="startCreate()"><mat-icon>add</mat-icon> Nuevo</button>
  </div>

  <mat-card>
    <div class="toolbar">
      <mat-form-field appearance="outline" style="width: 280px;">
        <mat-label>Buscar</mat-label>
        <input matInput [(ngModel)]="query" placeholder="Nombre o SKU" />
      </mat-form-field>
    </div>

    <div class="table-wrap">
      <table mat-table [dataSource]="filtered()" class="mat-elevation-z1">
        <ng-container matColumnDef="sku">
          <th mat-header-cell *matHeaderCellDef> SKU </th>
          <td mat-cell *matCellDef="let row"> {{row.sku}} </td>
        </ng-container>

        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef> Nombre </th>
          <td mat-cell *matCellDef="let row"> {{row.name}} </td>
        </ng-container>

        <ng-container matColumnDef="prices">
          <th mat-header-cell *matHeaderCellDef> Precios </th>
          <td mat-cell *matCellDef="let row"> Compra: {{row.purchasePrice | currency:'CLP':'symbol'}} | Venta: {{row.salePrice | currency:'CLP':'symbol'}} </td>
        </ng-container>

        <ng-container matColumnDef="thresholds">
          <th mat-header-cell *matHeaderCellDef> Mín / Máx </th>
          <td mat-cell *matCellDef="let row"> {{row.minQty}} / {{row.maxQty}} </td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef> Acciones </th>
          <td mat-cell *matCellDef="let row">
            <button mat-icon-button color="primary" (click)="startEdit(row.id)"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button color="warn" (click)="remove(row.id)"><mat-icon>delete</mat-icon></button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
    </div>
  </mat-card>

  <mat-card class="form-card" *ngIf="formOpen()">
    <h3>{{ editingId() ? 'Editar' : 'Nuevo' }} producto</h3>
    <form (ngSubmit)="save()" class="grid">
      <mat-form-field appearance="outline">
        <mat-label>SKU</mat-label>
        <input matInput [(ngModel)]="form.sku" name="sku" required />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Nombre</mat-label>
        <input matInput [(ngModel)]="form.name" name="name" required />
      </mat-form-field>
      <mat-form-field appearance="outline" class="col-2">
        <mat-label>Descripción</mat-label>
        <input matInput [(ngModel)]="form.description" name="description" />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Cantidad mínima</mat-label>
        <input matInput type="number" [(ngModel)]="form.minQty" name="minQty" required />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Cantidad máxima</mat-label>
        <input matInput type="number" [(ngModel)]="form.maxQty" name="maxQty" required />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Precio de compra</mat-label>
        <input matInput type="number" [(ngModel)]="form.purchasePrice" name="purchasePrice" required />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Precio de venta</mat-label>
        <input matInput type="number" [(ngModel)]="form.salePrice" name="salePrice" required />
      </mat-form-field>
      <div class="actions col-2">
        <button mat-stroked-button type="button" (click)="cancel()">Cancelar</button>
        <span class="spacer"></span>
        <button mat-flat-button color="primary" type="submit">Guardar</button>
      </div>
    </form>
  </mat-card>
  `,
  styles: [
    `.header{display:flex;align-items:center;margin:8px 0 16px}`,
    `.toolbar{display:flex;gap:16px;align-items:center;margin:8px 0}`,
    `.table-wrap{overflow:auto}`,
    `.form-card{margin-top:16px}`,
    `.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}`,
    `.col-2{grid-column:1/-1}`,
    `.actions{display:flex;align-items:center}`,
  ]
})
export class ProductsPage {
  private store = inject(DataStoreService);

  displayedColumns = ['sku','name','prices','thresholds','actions'];
  query = '';

  formOpen = signal(false);
  editingId = signal<string | null>(null);
  form = {
    sku: '', name: '', description: '',
    minQty: 0, maxQty: 0, purchasePrice: 0, salePrice: 0, active: true
  };

  filtered = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.store.products().filter(p =>
      !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  });

  startCreate() {
    this.editingId.set(null);
    this.form = { sku: '', name: '', description: '', minQty: 10, maxQty: 100, purchasePrice: 0, salePrice: 0, active: true };
    this.formOpen.set(true);
  }

  startEdit(id: string) {
    const p = this.store.products().find(x => x.id === id);
    if (!p) return;
    this.editingId.set(id);
    this.form = { ...p } as any;
    this.formOpen.set(true);
  }

  cancel() { this.formOpen.set(false); }

  save() {
    const f: any = { ...this.form };
    if (this.editingId()) {
      this.store.updateProduct(this.editingId()!, f);
    } else {
      this.store.addProduct(f);
    }
    this.formOpen.set(false);
  }

  remove(id: string) {
    if (confirm('Eliminar producto?')) this.store.deleteProduct(id);
  }
}
