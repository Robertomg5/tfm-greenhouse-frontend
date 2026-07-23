import { Observable } from 'rxjs';
import { GeoLocation } from '../entities/geo-location.entity';

/**
 * Acceso a datos meteorológicos y de geolocalización (Open-Meteo).
 * Se consume desde el navegador (no desde el backend) para no depender
 * de que el simulador tenga salida a internet.
 */
export abstract class WeatherRepository {
  /** Busca poblaciones que coincidan con el texto introducido. */
  abstract search(query: string): Observable<GeoLocation[]>;

  /**
   * Devuelve la nubosidad diaria prevista (0 = despejado, 1 = cubierto)
   * para `days` días a partir de hoy en la ubicación indicada.
   */
  abstract getDailyCloudiness(
    latitude: number,
    longitude: number,
    days: number,
  ): Observable<number[]>;
}
