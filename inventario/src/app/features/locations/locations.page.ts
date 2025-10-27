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
  selector: 'app-locations-page',
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
  <div class="header">
    <h2>Tiendas y Bodegas</h2>
    <span class="spacer"></span>
    <button mat-flat-button color="primary" (click)="startCreate()"><mat-icon>add_business</mat-icon> Nueva</button>
  </div>

  <mat-card>
    <div class="toolbar">
      <mat-form-field appearance="outline" style="width: 280px;">
        <mat-label>Buscar</mat-label>
        <input matInput [(ngModel)]="query" placeholder="Nombre o Código" />
      </mat-form-field>
    </div>

    <div class="table-wrap">
      <table mat-table [dataSource]="filtered()" class="mat-elevation-z1">
        <ng-container matColumnDef="code">
          <th mat-header-cell *matHeaderCellDef> Código </th>
          <td mat-cell *matCellDef="let row"> {{row.code}} </td>
        </ng-container>

        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef> Nombre </th>
          <td mat-cell *matCellDef="let row"> {{row.name}} </td>
        </ng-container>

        <ng-container matColumnDef="type">
          <th mat-header-cell *matHeaderCellDef> Tipo </th>
          <td mat-cell *matCellDef="let row"> {{row.type === 'store' ? 'Tienda' : 'Bodega'}} </td>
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
    <h3>{{ editingId() ? 'Editar' : 'Nueva' }} ubicación</h3>
    <form (ngSubmit)="save()" class="grid">
      <mat-form-field appearance="outline">
        <mat-label>Código</mat-label>
        <input matInput [(ngModel)]="form.code" name="code" required />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Nombre</mat-label>
        <input matInput [(ngModel)]="form.name" name="name" required />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Tipo</mat-label>
        <mat-select [(ngModel)]="form.type" name="type" required>
          <mat-option [value]="'store'">Tienda</mat-option>
          <mat-option [value]="'warehouse'">Bodega</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" class="col-2">
        <mat-label>Dirección</mat-label>
        <input matInput [(ngModel)]="form.address" name="address" />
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
export class LocationsPage {
  private store = inject(DataStoreService);
  displayedColumns = ['code','name','type','actions'];
  query = '';

  formOpen = signal(false);
  editingId = signal<string | null>(null);
  form: any = { code: '', name: '', type: 'store', address: '', active: true };

  filtered = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.store.locations().filter(p =>
      !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)
    );
  });

  startCreate() { this.editingId.set(null); this.form = { code: '', name: '', type: 'store', address: '', active: true }; this.formOpen.set(true); }
  startEdit(id: string) { const l = this.store.locations().find(x => x.id === id); if (!l) return; this.editingId.set(id); this.form = { ...l } as any; this.formOpen.set(true); }
  cancel() { this.formOpen.set(false); }
  save() { const f: any = { ...this.form }; if (this.editingId()) this.store.updateLocation(this.editingId()!, f); else this.store.addLocation(f); this.formOpen.set(false); }
  remove(id: string) { if (confirm('Eliminar ubicación?')) this.store.deleteLocation(id); }
}
