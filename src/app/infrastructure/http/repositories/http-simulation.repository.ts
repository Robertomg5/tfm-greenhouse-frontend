import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  LiveStrategy,
  PredefinedStrategy,
} from '../../../domain/entities/strategy.entity';
import {
  LiveWeather,
  SimulationRepository,
} from '../../../domain/repositories/simulation.repository';
import { serializePredefinedStrategyParams } from '../strategy-params.serializer';
import { API_CONFIG, ApiEndpoints } from '../api.config';

interface StrategyResponse {
  strategy: string;
}

interface TankResponse {
  water_level: number;
}

interface WeatherResponse {
  location: string | null;
  cloudiness: number;
}

@Injectable({ providedIn: 'root' })
export class HttpSimulationRepository extends SimulationRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject(API_CONFIG);

  override getActiveStrategy(): Observable<LiveStrategy> {
    return this.http
      .get<StrategyResponse>(
        `${this.config.baseUrl}${ApiEndpoints.simulationStrategy}`,
      )
      .pipe(map((response) => response.strategy as LiveStrategy));
  }

  override setActiveStrategy(
    strategy: LiveStrategy,
    parameters?: Record<string, unknown> | null,
  ): Observable<LiveStrategy> {
    const body: Record<string, unknown> = { strategy };
    if (parameters && strategy !== 'manual') {
      body['parameters'] = serializePredefinedStrategyParams(
        strategy as PredefinedStrategy,
        parameters,
      );
    }
    return this.http
      .post<StrategyResponse>(
        `${this.config.baseUrl}${ApiEndpoints.simulationStrategy}`,
        body,
      )
      .pipe(map((response) => response.strategy as LiveStrategy));
  }

  override refillTank(): Observable<number> {
    return this.http
      .post<TankResponse>(
        `${this.config.baseUrl}${ApiEndpoints.simulationTankRefill}`,
        {},
      )
      .pipe(map((response) => response.water_level));
  }

  override getWeather(): Observable<LiveWeather> {
    return this.http
      .get<WeatherResponse>(
        `${this.config.baseUrl}${ApiEndpoints.simulationWeather}`,
      )
      .pipe(map((r) => ({ location: r.location, cloudiness: r.cloudiness })));
  }

  override setWeather(
    location: string | null,
    cloudiness: number,
  ): Observable<LiveWeather> {
    return this.http
      .post<WeatherResponse>(
        `${this.config.baseUrl}${ApiEndpoints.simulationWeather}`,
        { location, cloudiness },
      )
      .pipe(map((r) => ({ location: r.location, cloudiness: r.cloudiness })));
  }
}
