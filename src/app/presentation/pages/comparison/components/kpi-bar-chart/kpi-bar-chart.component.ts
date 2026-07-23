import { Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { Kpi } from '../../../../../domain/entities/kpi.entity';
import { Scenario } from '../../../../../domain/entities/scenario.entity';

export type KpiKey = keyof Kpi;

interface KpiOption {
  key: KpiKey;
  label: string;
  unit: string;
}

const KPI_OPTIONS: readonly KpiOption[] = [
  { key: 'totalWaterLiters', label: 'Agua total', unit: 'L' },
  { key: 'finalCropGrowth', label: 'Crecimiento final', unit: 'GDD' },
  { key: 'waterEfficiency', label: 'Eficiencia hídrica', unit: '' },
  { key: 'waterStressHours', label: 'Estrés hídrico', unit: 'h' },
  { key: 'totalEnergyKwh', label: 'Energía total', unit: 'kWh' },
  { key: 'irrigationActivations', label: 'Activaciones riego', unit: '' },
  { key: 'ventilationHours', label: 'Horas ventilación', unit: 'h' },
];

@Component({
  selector: 'app-kpi-bar-chart',
  standalone: true,
  imports: [MatCardModule, BaseChartDirective],
  templateUrl: './kpi-bar-chart.component.html',
  styleUrl: './kpi-bar-chart.component.scss',
})
export class KpiBarChartComponent {
  readonly scenarios = input.required<Scenario[]>();

  readonly options = KPI_OPTIONS;
  readonly chartType: ChartConfiguration<'bar'>['type'] = 'bar';

  readonly chartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { beginAtZero: true },
    },
  };

  readonly charts = computed<Array<{ option: KpiOption; data: ChartData<'bar'> }>>(() => {
    const list = this.scenarios();
    if (!list.length) return [];
    const labels = list.map((s) => s.name);
    return KPI_OPTIONS.map((option) => ({
      option,
      data: {
        labels,
        datasets: [
          {
            label: option.label,
            data: list.map((s) => Number(s.kpis[option.key] ?? 0)),
            backgroundColor: '#1976d2',
            borderRadius: 4,
          },
        ],
      },
    }));
  });
}
