import { Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { Sensor } from '../../../../../domain/entities/sensor.entity';

export interface LiveChartSnapshot {
  timestamp: Date;
  sensors: Sensor[];
}

@Component({
  selector: 'app-live-chart',
  standalone: true,
  imports: [MatCardModule, BaseChartDirective],
  templateUrl: './live-chart.component.html',
  styleUrl: './live-chart.component.scss',
})
export class LiveChartComponent {
  readonly history = input.required<LiveChartSnapshot[]>();

  readonly chartType: ChartConfiguration<'line'>['type'] = 'line';

  readonly chartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 300 },
    interaction: { mode: 'index', intersect: false },
    scales: {
      x: { ticks: { maxTicksLimit: 8 } },
      y: { beginAtZero: true },
    },
    plugins: {
      legend: { position: 'bottom' },
    },
  };

  readonly chartData = computed<ChartData<'line'>>(() => {
    const snapshots = this.history();
    const labels = snapshots.map((s) =>
      s.timestamp.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    );

    const seriesNames: Array<{
      key: 'temperature' | 'humidity' | 'soil_moisture' | 'solar_radiation';
      label: string;
      color: string;
    }> = [
      { key: 'temperature', label: 'Temperatura (°C)', color: '#ef5350' },
      { key: 'humidity', label: 'Humedad (%)', color: '#42a5f5' },
      { key: 'soil_moisture', label: 'Humedad suelo (%)', color: '#66bb6a' },
      { key: 'solar_radiation', label: 'Radiación (W/m²)', color: '#ffb300' },
    ];

    return {
      labels,
      datasets: seriesNames.map((s) => ({
        label: s.label,
        data: snapshots.map(
          (snap) => snap.sensors.find((sn) => sn.name === s.key)?.value ?? 0,
        ),
        borderColor: s.color,
        backgroundColor: s.color + '33',
        tension: 0.25,
        pointRadius: 1.5,
      })),
    };
  });
}
