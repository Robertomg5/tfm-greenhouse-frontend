export interface TimeWindow {
  start: string;
  end: string;
}

export interface ThresholdParameters {
  moisture_on: number;
  moisture_off: number;
}

export interface ScheduledParameters {
  windows: TimeWindow[];
}

export interface PredictiveParameters {
  window_start: string;
  window_end: string;
  preventive_limit: number;
  safety_limit: number;
  moisture_off: number;
}

export type StrategyParameters =
  | ThresholdParameters
  | ScheduledParameters
  | PredictiveParameters;
