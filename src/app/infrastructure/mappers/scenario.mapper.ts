import {
  Scenario,
  ScenarioComparison,
  ScenarioHourlySample,
} from '../../domain/entities/scenario.entity';
import {
  CustomTemplate,
  PredefinedStrategy,
  STRATEGY_METADATA,
} from '../../domain/entities/strategy.entity';
import { KpiMapper, RawKpiDto } from './kpi.mapper';

interface RawHourlySample {
  day?: number;
  sim_hour?: number;
  temperature?: number;
  soil_moisture?: number;
  crop_growth?: number;
  irrigating?: boolean;
  ventilating?: boolean;
}

interface RawScenarioDto {
  id?: number | string;
  scenario_id?: number | string;
  name?: string | null;
  strategy?: string;
  duration_days?: number;
  created_at?: string;
  kpis?: RawKpiDto;
  is_custom?: boolean;
  template?: CustomTemplate | null;
  parameters?: Record<string, unknown> | null;
  hourly_samples?: RawHourlySample[];
  location?: string | null;
}

interface RawComparisonDto {
  scenarios?: RawScenarioDto[];
}

export class ScenarioMapper {
  static fromJson(raw: RawScenarioDto): Scenario {
    const id = String(raw.scenario_id ?? raw.id ?? '');
    const isCustom =
      raw.is_custom === true ||
      raw.strategy === 'custom' ||
      raw.template != null;
    // Para escenarios predefinidos antiguos sin nombre, se traduce la
    // estrategia a su etiqueta en español (los nuevos ya llegan traducidos).
    const displayName =
      raw.name ??
      STRATEGY_METADATA[raw.strategy as PredefinedStrategy]?.label ??
      raw.strategy ??
      `scenario-${id || '?'}`;
    return new Scenario(
      id,
      String(displayName),
      String(raw.strategy ?? 'unknown'),
      Number(raw.duration_days ?? 0),
      raw.created_at ? new Date(raw.created_at) : new Date(),
      KpiMapper.fromJson(raw.kpis),
      isCustom,
      (raw.template ?? null) as CustomTemplate | null,
      raw.parameters ?? null,
      (raw.hourly_samples ?? []).map(ScenarioMapper.sampleFromJson),
      raw.location ?? null,
    );
  }

  static listFromJson(raw: unknown): Scenario[] {
    if (Array.isArray(raw)) {
      return raw.map((entry) => ScenarioMapper.fromJson(entry as RawScenarioDto));
    }
    if (raw && typeof raw === 'object') {
      const record = raw as { scenarios?: RawScenarioDto[] };
      if (Array.isArray(record.scenarios)) {
        return record.scenarios.map((entry) => ScenarioMapper.fromJson(entry));
      }
    }
    return [];
  }

  static comparisonFromJson(raw: RawComparisonDto | RawScenarioDto[] | unknown): ScenarioComparison {
    const items = Array.isArray(raw)
      ? raw
      : ((raw as RawComparisonDto)?.scenarios ?? []);
    return new ScenarioComparison(
      items.map((entry) => {
        const mapped = ScenarioMapper.fromJson(entry);
        return {
          id: mapped.id,
          name: mapped.name,
          strategy: mapped.strategy,
          durationDays: mapped.durationDays,
          kpis: mapped.kpis,
        };
      }),
    );
  }

  private static sampleFromJson(raw: RawHourlySample): ScenarioHourlySample {
    return {
      day: Number(raw.day ?? 0),
      hour: Number(raw.sim_hour ?? 0),
      temperature: Number(raw.temperature ?? 0),
      soilMoisture: Number(raw.soil_moisture ?? 0),
      cropGrowth: Number(raw.crop_growth ?? 0),
      irrigationActive: Boolean(raw.irrigating),
      ventilationActive: Boolean(raw.ventilating),
    };
  }
}
