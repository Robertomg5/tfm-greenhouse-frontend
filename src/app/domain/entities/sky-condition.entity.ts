/** Condición del cielo derivada de la nubosidad (fracción 0-1). */
export interface SkyCondition {
  id: 'sunny' | 'partly' | 'cloudy';
  label: string;
  emoji: string;
}

/**
 * Traduce una fracción de nubosidad (0 = despejado, 1 = cubierto) a una
 * condición del cielo legible. Umbrales: <25 % soleado, <60 % parcialmente
 * nublado, resto nublado.
 */
export function skyConditionFromCloudiness(cloudiness: number): SkyCondition {
  const c = Math.max(0, Math.min(1, cloudiness));
  if (c < 0.25) return { id: 'sunny', label: 'Soleado', emoji: '☀️' };
  if (c < 0.6) return { id: 'partly', label: 'Parcialmente nublado', emoji: '⛅' };
  return { id: 'cloudy', label: 'Nublado', emoji: '☁️' };
}
