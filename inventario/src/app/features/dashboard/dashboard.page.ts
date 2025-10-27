import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStoreService } from '../../core/services/data-store.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';

@Component({
  standalone: true,
  selector: 'app-dashboard-page',
  imports: [CommonModule, MatCardModule, MatIconModule, BaseChartDirective],
  template: `
  <div class="grid">
    <mat-card class="stat">
      <div class="value">{{totProducts()}}</div>
      <div class="label"><mat-icon>inventory_2</mat-icon> Productos</div>
    </mat-card>
    <mat-card class="stat">
      <div class="value">{{totLocations()}}</div>
      <div class="label"><mat-icon>store</mat-icon> Ubicaciones</div>
    </mat-card>
    <mat-card class="stat warn" *ngIf="lowStock() > 0">
      <div class="value">{{lowStock()}}</div>
      <div class="label"><mat-icon>warning</mat-icon> Bajo stock</div>
    </mat-card>
  </div>

  <mat-card style="height:360px">
    <h3>Stock total por producto</h3>
    <canvas baseChart [type]="barType" [data]="barData()" [options]="barOptions"></canvas>
  </mat-card>
  `,
  styles: [
    `.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:16px}`,
    `.stat{padding:16px;text-align:center}`,
    `.stat .value{font-size:2rem;font-weight:700}`,
    `.stat .label{color:#666;display:flex;align-items:center;gap:6px;justify-content:center}`,
    `.warn{border-left:4px solid #ef6c00}`
  ]
})
export class DashboardPage {
  store = inject(DataStoreService);
  totProducts = computed(() => this.store.products().length);
  totLocations = computed(() => this.store.locations().length);
  lowStock = computed(() => this.store.lowStockProductIds().length);

  barType: ChartType = 'bar';
  barData = computed<ChartConfiguration['data']>(() => {
    const labels = this.store.products().map(p => p.sku);
    const totals = this.store.products().map(p => this.store.getTotalStock(p.id));
    return { labels, datasets: [{ label: 'Unidades', data: totals, backgroundColor: '#3f51b5' }] };
  });
  barOptions: ChartConfiguration['options'] = { responsive: true, maintainAspectRatio: false };
}
