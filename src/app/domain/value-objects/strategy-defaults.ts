import {
  PredictiveParameters,
  ThresholdParameters,
  TimeWindow,
} from './strategy-parameters.vo';

/**
 * Valores umbrales por defecto de cada estrategia parametrizable, usados
 * tanto al ejecutar escenarios como al configurar la estrategia en vivo del
 * dashboard. Coinciden con los valores «de fábrica» de las estrategias
 * predefinidas del backend.
 */
export const THRESHOLD_DEFAULTS_BY_STRATEGY: Readonly<
  Record<string, ThresholdParameters>
> = {
  threshold: { moisture_on: 30, moisture_off: 60 },
  eco: { moisture_on: 25, moisture_off: 50 },
};

export const SCHEDULED_WINDOW_DEFAULTS: TimeWindow[] = [
  { start: '07:00', end: '07:30' },
  { start: '19:00', end: '19:30' },
];

export const PREDICTIVE_DEFAULTS: PredictiveParameters = {
  window_start: '09:00',
  window_end: '11:00',
  preventive_limit: 45,
  safety_limit: 25,
  moisture_off: 60,
};
