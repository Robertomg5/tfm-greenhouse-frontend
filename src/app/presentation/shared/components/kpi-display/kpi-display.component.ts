import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Kpi } from '../../../../domain/entities/kpi.entity';

interface KpiRow {
  key: keyof Kpi;
  label: string;
  unit: string;
  icon: string;
  digits: string;
  description: string;
}

const KPI_ROWS: readonly KpiRow[] = [
  {
    key: 'totalWaterLiters',
    label: 'Agua total',
    unit: 'L',
    icon: 'opacity',
    digits: '1.1-2',
    description: 'Litros de agua totales gastados en riego durante toda la simulación.',
  },
  {
    key: 'totalEnergyKwh',
    label: 'Energía total',
    unit: 'kWh',
    icon: 'bolt',
    digits: '1.2-3',
    description: 'Energía eléctrica total consumida (bomba de riego + ventiladores).',
  },
  {
    key: 'pumpEnergyKwh',
    label: 'Energía bomba',
    unit: 'kWh',
    icon: 'water_pump',
    digits: '1.2-3',
    description: 'Energía consumida solo por la bomba de riego.',
  },
  {
    key: 'fanEnergyKwh',
    label: 'Energía ventilación',
    unit: 'kWh',
    icon: 'air',
    digits: '1.2-3',
    description: 'Energía consumida solo por los ventiladores.',
  },
  {
    key: 'finalCropGrowth',
    label: 'Crecimiento final',
    unit: 'GDD',
    icon: 'spa',
    digits: '1.2-3',
    description: 'Índice de crecimiento del cultivo alcanzado al final de la simulación (más alto es mejor).',
  },
  {
    key: 'waterEfficiency',
    label: 'Eficiencia hídrica',
    unit: '',
    icon: 'eco',
    digits: '1.4-4',
    description: 'Crecimiento del cultivo obtenido por cada litro de agua gastado (más alto es más eficiente).',
  },
  {
    key: 'waterStressHours',
    label: 'Estrés hídrico',
    unit: 'h',
    icon: 'warning',
    digits: '1.1-2',
    description: 'Horas totales en las que la humedad del suelo estuvo por debajo del nivel saludable para el cultivo.',
  },
  {
    key: 'irrigationActivations',
    label: 'Activaciones riego',
    unit: '',
    icon: 'water_drop',
    digits: '1.0-0',
    description: 'Número de veces que se activó el riego durante la simulación.',
  },
  {
    key: 'ventilationHours',
    label: 'Horas ventilación',
    unit: 'h',
    icon: 'schedule',
    digits: '1.1-2',
    description: 'Horas totales que estuvo funcionando la ventilación.',
  },
  {
    key: 'ventilationActivations',
    label: 'Activaciones ventilación',
    unit: '',
    icon: 'replay',
    digits: '1.0-0',
    description: 'Número de veces que se activó la ventilación durante la simulación.',
  },
];

@Component({
  selector: 'app-kpi-display',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatTooltipModule, DecimalPipe],
  templateUrl: './kpi-display.component.html',
  styleUrl: './kpi-display.component.scss',
})
export class KpiDisplayComponent {
  readonly kpi = input.required<Kpi>();
  readonly title = input<string>('Indicadores');

  readonly rows = computed(() =>
    KPI_ROWS.map((row) => ({
      ...row,
      value: Number(this.kpi()[row.key] ?? 0),
    })),
  );
}
