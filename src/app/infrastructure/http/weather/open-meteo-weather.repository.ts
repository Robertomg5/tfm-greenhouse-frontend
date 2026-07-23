import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { GeoLocation } from '../../../domain/entities/geo-location.entity';
import { WeatherRepository } from '../../../domain/repositories/weather.repository';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const MAX_FORECAST_DAYS = 16; // límite de la API de previsión de Open-Meteo

interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

interface ForecastResponse {
  hourly?: {
    time: string[];
    cloud_cover: number[];
  };
}

@Injectable({ providedIn: 'root' })
export class OpenMeteoWeatherRepository extends WeatherRepository {
  private readonly http = inject(HttpClient);

  override search(query: string): Observable<GeoLocation[]> {
    const url = `${GEOCODING_URL}?name=${encodeURIComponent(query)}&count=5&language=es&format=json`;
    return this.http.get<GeocodingResponse>(url).pipe(
      map((response) =>
        (response.results ?? []).map((result) => ({
          name: result.name,
          latitude: result.latitude,
          longitude: result.longitude,
          admin1: result.admin1 ?? null,
          country: result.country ?? null,
          displayName: [result.name, result.admin1, result.country]
            .filter(Boolean)
            .join(', '),
        })),
      ),
    );
  }

  override getDailyCloudiness(
    latitude: number,
    longitude: number,
    days: number,
  ): Observable<number[]> {
    const forecastDays = Math.min(Math.max(days, 1), MAX_FORECAST_DAYS);
    const url =
      `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}` +
      `&hourly=cloud_cover&forecast_days=${forecastDays}&timezone=auto`;

    return this.http.get<ForecastResponse>(url).pipe(
      map((response) => this.toDailyCloudiness(response, days)),
    );
  }

  /**
   * Agrega la nubosidad horaria (%) a una media diaria en horas de sol
   * (06:00–20:00), la normaliza a fracción [0,1] y la repite cíclicamente
   * hasta cubrir los `days` solicitados (la previsión llega a 16 días).
   */
  private toDailyCloudiness(response: ForecastResponse, days: number): number[] {
    const times = response.hourly?.time ?? [];
    const cover = response.hourly?.cloud_cover ?? [];

    const perDay = new Map<string, { sum: number; count: number }>();
    for (let i = 0; i < times.length; i++) {
      const date = times[i].slice(0, 10);
      const hour = Number(times[i].slice(11, 13));
      if (hour >= 6 && hour < 20) {
        const entry = perDay.get(date) ?? { sum: 0, count: 0 };
        entry.sum += cover[i] ?? 0;
        entry.count += 1;
        perDay.set(date, entry);
      }
    }

    const daily = [...perDay.values()].map((entry) =>
      entry.count ? entry.sum / entry.count / 100 : 0,
    );

    if (!daily.length) return [];

    const result: number[] = [];
    for (let i = 0; i < days; i++) {
      result.push(daily[i % daily.length]);
    }
    return result;
  }
}
