import { CustomTemplate } from '../../domain/entities/strategy.entity';
import {
  PredictiveParameters,
  ScheduledParameters,
  ThresholdParameters,
} from '../../domain/value-objects/strategy-parameters.vo';

export interface RunCustomScenarioDto {
  name: string;
  template: CustomTemplate;
  durationDays: number;
  parameters: ThresholdParameters | ScheduledParameters | PredictiveParameters;
  ventilation?: { tempOn: number; tempOff: number } | null;
  location?: string | null;
  cloudiness?: number[] | null;
}
