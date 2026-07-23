import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Sensor, SensorName } from '../../../domain/entities/sensor.entity';
import { SensorsRepository } from '../../../domain/repositories/sensors.repository';
import { SensorMapper } from '../../mappers/sensor.mapper';
import { API_CONFIG, ApiEndpoints } from '../api.config';

@Injectable({ providedIn: 'root' })
export class HttpSensorsRepository extends SensorsRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject(API_CONFIG);

  override getAll(): Observable<Sensor[]> {
    return this.http
      .get<unknown>(`${this.config.baseUrl}${ApiEndpoints.sensors}`)
      .pipe(map((raw) => SensorMapper.listFromJson(raw)));
  }

  override getByName(name: SensorName): Observable<Sensor> {
    return this.http
      .get<unknown>(`${this.config.baseUrl}${ApiEndpoints.sensorByName(name)}`)
      .pipe(map((raw) => SensorMapper.fromJson(raw as object, name)));
  }
}
