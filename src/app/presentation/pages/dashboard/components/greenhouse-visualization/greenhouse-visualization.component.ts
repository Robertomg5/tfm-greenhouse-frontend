import { DecimalPipe, NgClass } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { ActuatorsState } from '../../../../../domain/entities/actuator.entity';
import { Sensor, SensorName } from '../../../../../domain/entities/sensor.entity';

/**
 * Vista gráfica del invernadero: renderiza un SVG con la silueta del
 * invernadero y ubica en él los sensores (temperatura, humedad ambiental,
 * radiación solar, humedad del suelo, nivel del depósito y crecimiento del
 * cultivo) y los actuadores (riego y ventilación). Los valores numéricos
 * de los sensores modulan visualmente el dibujo (nivel del depósito,
 * intensidad del sol, altura del cultivo, color del suelo), y los
 * actuadores tienen animaciones cuando están activos.
 */
@Component({
  selector: 'app-greenhouse-visualization',
  standalone: true,
  imports: [DecimalPipe, NgClass],
  templateUrl: './greenhouse-visualization.component.html',
  styleUrl: './greenhouse-visualization.component.scss',
})
export class GreenhouseVisualizationComponent {
  readonly sensors = input.required<Sensor[]>();
  readonly actuators = input<ActuatorsState | null>(null);
  /** Nubosidad real de la localización (0 = despejado, 1 = cubierto). */
  readonly cloudiness = input<number>(0);

  /** Posiciones X de las plantas dentro del invernadero (coordenadas SVG). */
  readonly plantPositions = [290, 340, 400, 460, 510];

  /** Mapa nombre→valor para acceso rápido desde la plantilla. */
  private readonly sensorMap = computed<Partial<Record<SensorName, Sensor>>>(() => {
    const out: Partial<Record<SensorName, Sensor>> = {};
    for (const s of this.sensors()) out[s.name] = s;
    return out;
  });

  readonly temperature = computed(() => this.sensorMap().temperature?.value ?? 0);
  readonly humidity = computed(() => this.sensorMap().humidity?.value ?? 0);
  readonly radiation = computed(() => this.sensorMap().solar_radiation?.value ?? 0);
  readonly soilMoisture = computed(() => this.sensorMap().soil_moisture?.value ?? 0);
  readonly waterLevel = computed(() => this.sensorMap().water_level?.value ?? 0);
  readonly cropGrowth = computed(() => this.sensorMap().crop_growth?.value ?? 0);

  readonly irrigating = computed(() => this.actuators()?.irrigation.active ?? false);
  readonly ventilating = computed(() => this.actuators()?.ventilation.active ?? false);

  /** El depósito está vacío (no se puede regar). */
  readonly emptyTank = computed(() => this.waterLevel() <= 0);

  /** Opacidad de las nubes dibujadas, proporcional a la nubosidad. */
  readonly cloudOpacity = computed(() =>
    Math.max(0, Math.min(0.95, this.cloudiness())),
  );

  /**
   * Opacidad del sol en función de la radiación solar. El máximo modelado
   * es ~900 W/m² (mediodía sin nubes) → opacidad 1.0; por la noche la
   * radiación es 0 → sol invisible.
   */
  readonly sunOpacity = computed(() =>
    Math.max(0, Math.min(1, this.radiation() / 900)),
  );

  /** ¿Es de noche? Para pintar el cielo oscuro y ocultar los rayos del sol. */
  readonly isNight = computed(() => this.radiation() < 5);

  /** Altura de la barra de líquido del termómetro (0-100 en coordenadas SVG). */
  readonly thermoFill = computed(() => {
    const t = this.temperature();
    const min = 10;
    const max = 40;
    const pct = Math.max(0, Math.min(1, (t - min) / (max - min)));
    return pct * 100;
  });

  /** Altura del líquido dentro del depósito (0-100 en coordenadas SVG). */
  readonly tankFillHeight = computed(() =>
    Math.max(0, Math.min(100, this.waterLevel())),
  );

  /** Color del suelo: más marrón oscuro cuanto más húmedo. */
  readonly soilColor = computed(() => {
    const m = Math.max(0, Math.min(100, this.soilMoisture()));
    // Interpolación entre marrón claro seco (#c9a06a) y marrón oscuro húmedo (#5d3a1a)
    const dryR = 201, dryG = 160, dryB = 106;
    const wetR = 93, wetG = 58, wetB = 26;
    const t = m / 100;
    const r = Math.round(dryR + (wetR - dryR) * t);
    const g = Math.round(dryG + (wetG - dryG) * t);
    const b = Math.round(dryB + (wetB - dryB) * t);
    return `rgb(${r}, ${g}, ${b})`;
  });

  /** Altura de las plantas (0-100 en coordenadas SVG) según crop_growth. */
  readonly plantHeight = computed(() => {
    // crop_growth acumula en un rango típico 0-100 (índice); lo escalamos a 60px máx.
    const g = Math.max(0, Math.min(100, this.cropGrowth() * 1.5));
    return 10 + (g / 100) * 60;
  });
}
