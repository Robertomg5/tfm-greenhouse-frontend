import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Sensor, SensorName } from '../../../../domain/entities/sensor.entity';

interface SensorMeta {
  label: string;
  icon: string;
  color: string;
}

const SENSOR_META: Readonly<Record<SensorName, SensorMeta>> = {
  temperature: { label: 'Temperatura', icon: 'thermostat', color: '#ef5350' },
  humidity: { label: 'Humedad ambiental', icon: 'water_drop', color: '#42a5f5' },
  solar_radiation: { label: 'Radiación solar', icon: 'wb_sunny', color: '#ffb300' },
  soil_moisture: { label: 'Humedad del suelo', icon: 'grass', color: '#66bb6a' },
  water_level: { label: 'Depósito de agua', icon: 'opacity', color: '#26a69a' },
  crop_growth: { label: 'Crecimiento', icon: 'spa', color: '#8d6e63' },
};

@Component({
  selector: 'app-sensor-card',
  standalone: true,
  imports: [MatCardModule, MatIconModule, DecimalPipe],
  templateUrl: './sensor-card.component.html',
  styleUrl: './sensor-card.component.scss',
})
export class SensorCardComponent {
  readonly sensor = input.required<Sensor>();

  readonly meta = computed<SensorMeta>(
    () => SENSOR_META[this.sensor().name] ?? { label: this.sensor().name, icon: 'sensors', color: '#607d8b' },
  );
}
