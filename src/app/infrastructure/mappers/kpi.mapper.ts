import { Kpi } from '../../domain/entities/kpi.entity';

export interface RawKpiDto {
  total_water_liters?: number;
  total_energy_kwh?: number;
  pump_energy_kwh?: number;
  fan_energy_kwh?: number;
  final_crop_growth?: number;
  water_efficiency?: number;
  water_stress_hours?: number;
  irrigation_activations?: number;
  ventilation_hours?: number;
  ventilation_activations?: number;
}

export class KpiMapper {
  static fromJson(raw: RawKpiDto | undefined | null): Kpi {
    const safe = raw ?? {};
    return new Kpi(
      Number(safe.total_water_liters ?? 0),
      Number(safe.total_energy_kwh ?? 0),
      Number(safe.pump_energy_kwh ?? 0),
      Number(safe.fan_energy_kwh ?? 0),
      Number(safe.final_crop_growth ?? 0),
      Number(safe.water_efficiency ?? 0),
      Number(safe.water_stress_hours ?? 0),
      Number(safe.irrigation_activations ?? 0),
      Number(safe.ventilation_hours ?? 0),
      Number(safe.ventilation_activations ?? 0),
    );
  }
}
