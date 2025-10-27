import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStoreService } from '../../core/services/data-store.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';

@Component({
  standalone: true,
  selector: 'app-receptions-page',
  imports: [CommonModule, MatCardModule, MatButtonModule, MatTableModule],
  template: `
  <h2>Recepciones</h2>
  <mat-card>
    <h3>Órdenes pendientes</h3>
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
      <ng-container matColumnDef="actions">
        <th mat-header-cell *matHeaderCellDef> Acciones </th>
        <td mat-cell *matCellDef="let r">
          <button mat-flat-button color="primary" (click)="receive(r.id)">Recepcionar</button>
        </td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="displayed"></tr>
      <tr mat-row *matRowDef="let row; columns: displayed;"></tr>
    </table>
  </mat-card>
  `
})
export class ReceptionsPage {
  store = inject(DataStoreService);
  displayed = ['id','location','lines','actions'];
  rows = computed(() => {
    const locations = new Map(this.store.locations().map(l => [l.id, l.name]));
    const products = new Map(this.store.products().map(p => [p.id, p.name]));
    return this.store.purchases().filter(p => p.status !== 'received' && p.status !== 'cancelled').map(po => ({
      id: po.id,
      location: locations.get(po.locationId) || po.locationId,
      lines: po.lines.map(l => `${products.get(l.productId) || l.productId} x ${l.quantity}`).join(', ')
    }));
  });
  receive(id: string) { this.store.receivePurchaseOrder(id); }
}
