import { Kpi } from '../../domain/entities/kpi.entity';

export interface ScenarioResultDto {
  id: string;
  name: string;
  strategy: string;
  durationDays: number;
  kpis: Kpi;
}
