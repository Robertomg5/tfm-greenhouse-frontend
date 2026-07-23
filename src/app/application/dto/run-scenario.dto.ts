import { PredefinedStrategy } from '../../domain/entities/strategy.entity';

export interface RunScenarioDto {
  strategy: PredefinedStrategy;
  durationDays: number;
  parameters?: Record<string, unknown> | null;
  location?: string | null;
  cloudiness?: number[] | null;
}
