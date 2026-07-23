export type PredefinedStrategy =
  | 'no_irrigation'
  | 'scheduled'
  | 'threshold'
  | 'predictive'
  | 'night'
  | 'adaptive'
  | 'eco';

export type CustomTemplate = 'threshold' | 'scheduled' | 'predictive';

/** Estrategia que puede seguir la simulación en vivo del dashboard. */
export type LiveStrategy = PredefinedStrategy | 'manual';

export interface LiveStrategyOption {
  value: LiveStrategy;
  label: string;
  description: string;
}

export interface CustomTemplateMetadata {
  id: CustomTemplate;
  label: string;
  description: string;
  icon: string;
}

export const CUSTOM_TEMPLATE_METADATA: Readonly<
  Record<CustomTemplate, CustomTemplateMetadata>
> = {
  threshold: {
    id: 'threshold',
    label: 'Umbral',
    description: 'Riego reactivo: activa cuando la humedad baja de X % y para cuando supera Y %.',
    icon: 'sensors',
  },
  scheduled: {
    id: 'scheduled',
    label: 'Programado',
    description: 'Riego en una o varias ventanas horarias fijas.',
    icon: 'schedule',
  },
  predictive: {
    id: 'predictive',
    label: 'Predictivo',
    description: 'Riego anticipativo dentro de una ventana, con red de seguridad reactiva.',
    icon: 'insights',
  },
};

export const PREDEFINED_STRATEGIES: readonly PredefinedStrategy[] = [
  'no_irrigation',
  'scheduled',
  'threshold',
  'predictive',
  'night',
  'adaptive',
  'eco',
] as const;

export interface StrategyMetadata {
  id: PredefinedStrategy;
  label: string;
  philosophy: string;
  description: string;
}

export const STRATEGY_METADATA: Readonly<Record<PredefinedStrategy, StrategyMetadata>> = {
  no_irrigation: {
    id: 'no_irrigation',
    label: 'Sin riego',
    philosophy: 'Línea base',
    description: 'Nunca riega. Sirve de referencia para medir el impacto de las demás estrategias.',
  },
  scheduled: {
    id: 'scheduled',
    label: 'Programado',
    philosophy: 'Control temporal ciego',
    description: 'Riega en ventanas fijas 07:00–07:30 y 19:00–19:30 sin atender a la humedad.',
  },
  threshold: {
    id: 'threshold',
    label: 'Umbral',
    philosophy: 'Control reactivo',
    description: 'Riega si la humedad del suelo cae por debajo del 30 % y para cuando supera el 60 %.',
  },
  predictive: {
    id: 'predictive',
    label: 'Predictivo',
    philosophy: 'Control anticipativo',
    description:
      'Riega entre 09:00–11:00 si la humedad < 45 %, con red de seguridad reactiva si < 25 %.',
  },
  night: {
    id: 'night',
    label: 'Nocturno',
    philosophy: 'Control temporal optimizado',
    description: 'Riega solo entre 22:00 y 04:00 para minimizar la evaporación.',
  },
  adaptive: {
    id: 'adaptive',
    label: 'Adaptativo',
    philosophy: 'Control adaptativo',
    description:
      'Riega al atardecer si la radiación solar acumulada del día ha sido elevada.',
  },
  eco: {
    id: 'eco',
    label: 'Eco',
    philosophy: 'Control restrictivo',
    description: 'Riega solo cuando la humedad < 25 % y para en > 50 %. Más ahorro, más estrés.',
  },
};

/**
 * Opciones para el selector de estrategia en vivo del dashboard: las 7
 * estrategias predefinidas más el modo manual (sin estrategia).
 */
export const LIVE_STRATEGY_OPTIONS: readonly LiveStrategyOption[] = [
  {
    value: 'manual',
    label: 'Sin estrategia (control manual)',
    description: 'No se sigue ninguna estrategia; controlas los actuadores a mano desde el dashboard.',
  },
  ...PREDEFINED_STRATEGIES.map((id) => ({
    value: id as LiveStrategy,
    label: STRATEGY_METADATA[id].label,
    description: STRATEGY_METADATA[id].description,
  })),
];

export function liveStrategyLabel(strategy: LiveStrategy): string {
  return (
    LIVE_STRATEGY_OPTIONS.find((option) => option.value === strategy)?.label ??
    strategy
  );
}

export type StrategyParamType = CustomTemplate | null;

export const STRATEGY_PARAM_CONFIG: Readonly<Record<PredefinedStrategy, StrategyParamType>> = {
  threshold: 'threshold',
  eco: 'threshold',
  scheduled: 'scheduled',
  predictive: 'predictive',
  no_irrigation: null,
  night: null,
  adaptive: null,
};
