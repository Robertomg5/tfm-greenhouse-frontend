import { Kpi } from './kpi.entity';
import { CustomTemplate, PredefinedStrategy } from './strategy.entity';

export interface ScenarioHourlySample {
  day: number;
  hour: number;
  temperature: number;
  soilMoisture: number;
  cropGrowth: number;
  irrigationActive: boolean;
  ventilationActive: boolean;
}

export class Scenario {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly strategy: PredefinedStrategy | CustomTemplate | string,
    public readonly durationDays: number,
    public readonly createdAt: Date,
    public readonly kpis: Kpi,
    public readonly isCustom: boolean,
    public readonly template: CustomTemplate | null,
    public readonly parameters: Record<string, unknown> | null,
    public readonly hourlySamples: ScenarioHourlySample[] = [],
    public readonly location: string | null = null,
  ) {}
}

export class ScenarioComparison {
  constructor(
    public readonly scenarios: Array<{
      id: string;
      name: string;
      strategy: string;
      durationDays: number;
      kpis: Kpi;
    }>,
  ) {}
}
