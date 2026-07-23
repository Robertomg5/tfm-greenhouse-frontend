import {
  CustomTemplate,
  PredefinedStrategy,
  STRATEGY_PARAM_CONFIG,
} from '../../domain/entities/strategy.entity';
import {
  PredictiveParameters,
  ScheduledParameters,
} from '../../domain/value-objects/strategy-parameters.vo';

/**
 * Convierte una hora "HH:MM" a horas decimales (0-24) como espera el
 * backend: "07:30" -> 7.5, "19:00" -> 19. Si ya es un número, lo devuelve.
 */
export function timeToDecimalHours(value: string | number): number {
  if (typeof value === 'number') return value;
  const [hours, minutes] = value.split(':').map(Number);
  return (hours || 0) + (minutes || 0) / 60;
}

/**
 * Adapta los parámetros del dominio al contrato del backend según la
 * plantilla: las horas ("scheduled"/"predictive") van como horas decimales
 * (0-24), no como cadenas "HH:MM". Para "threshold" se envían tal cual.
 */
export function serializeParamsForTemplate(
  template: CustomTemplate,
  parameters: Record<string, unknown>,
): Record<string, unknown> {
  if (template === 'scheduled') {
    const params = parameters as unknown as ScheduledParameters;
    return {
      windows: params.windows.map((window) => ({
        start: timeToDecimalHours(window.start),
        end: timeToDecimalHours(window.end),
      })),
    };
  }

  if (template === 'predictive') {
    const params = parameters as unknown as PredictiveParameters;
    return {
      window_start: timeToDecimalHours(params.window_start),
      window_end: timeToDecimalHours(params.window_end),
      preventive_limit: params.preventive_limit,
      safety_limit: params.safety_limit,
      moisture_off: params.moisture_off,
    };
  }

  return parameters;
}

/**
 * Serializa los parámetros de una estrategia predefinida parametrizable
 * (threshold/eco -> plantilla threshold, scheduled, predictive). Para las
 * estrategias sin parámetros devuelve el objeto tal cual.
 */
export function serializePredefinedStrategyParams(
  strategy: PredefinedStrategy,
  parameters: Record<string, unknown>,
): Record<string, unknown> {
  const template = STRATEGY_PARAM_CONFIG[strategy];
  if (!template) return parameters;
  return serializeParamsForTemplate(template, parameters);
}
