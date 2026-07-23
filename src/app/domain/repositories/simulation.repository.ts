import { Observable } from 'rxjs';
import { LiveStrategy } from '../entities/strategy.entity';

/** Clima activo de la simulación en vivo (localización + nubosidad de hoy). */
export interface LiveWeather {
  location: string | null;
  cloudiness: number;
}

/**
 * Control de la simulación en vivo del dashboard: consultar y cambiar la
 * estrategia que el simulador sigue en cada momento, recargar el depósito
 * de agua y fijar el clima real por localización.
 */
export abstract class SimulationRepository {
  abstract getActiveStrategy(): Observable<LiveStrategy>;
  /**
   * Fija la estrategia en vivo, opcionalmente con parámetros (umbrales)
   * personalizados para las estrategias parametrizables (threshold/eco,
   * scheduled, predictive).
   */
  abstract setActiveStrategy(
    strategy: LiveStrategy,
    parameters?: Record<string, unknown> | null,
  ): Observable<LiveStrategy>;
  /** Rellena el depósito de agua al 100 %; devuelve el nuevo nivel. */
  abstract refillTank(): Observable<number>;
  /** Consulta el clima activo (localización + nubosidad). */
  abstract getWeather(): Observable<LiveWeather>;
  /** Fija la localización y su nubosidad prevista para hoy (0-1). */
  abstract setWeather(location: string | null, cloudiness: number): Observable<LiveWeather>;
}
