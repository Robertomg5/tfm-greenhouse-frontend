import { Observable } from 'rxjs';
import { Scenario, ScenarioComparison } from '../entities/scenario.entity';
import {
  CustomTemplate,
  PredefinedStrategy,
} from '../entities/strategy.entity';
import {
  PredictiveParameters,
  ScheduledParameters,
  ThresholdParameters,
} from '../value-objects/strategy-parameters.vo';
import { VentilationConfig } from '../value-objects/ventilation-config.vo';

export interface RunPredefinedRequest {
  strategy: PredefinedStrategy;
  durationDays: number;
  parameters?: Record<string, unknown> | null;
  location?: string | null;
  cloudiness?: number[] | null;
}

export interface RunCustomRequest {
  name: string;
  template: CustomTemplate;
  durationDays: number;
  parameters: ThresholdParameters | ScheduledParameters | PredictiveParameters;
  ventilation?: VentilationConfig | null;
  location?: string | null;
  cloudiness?: number[] | null;
}

export interface CustomTemplateSchemas {
  threshold: unknown;
  scheduled: unknown;
  predictive: unknown;
  ventilation: unknown;
}

export abstract class ScenariosRepository {
  abstract list(): Observable<Scenario[]>;
  abstract getById(id: string): Observable<Scenario>;
  abstract compare(): Observable<ScenarioComparison>;
  abstract runPredefined(request: RunPredefinedRequest): Observable<Scenario>;
  abstract runCustom(request: RunCustomRequest): Observable<Scenario>;
  abstract exportCsv(id: string): Observable<Blob>;
  abstract getCustomTemplates(): Observable<CustomTemplateSchemas>;
}
