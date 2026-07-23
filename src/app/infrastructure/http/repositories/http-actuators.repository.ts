import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ActuatorsState } from '../../../domain/entities/actuator.entity';
import { ActuatorsRepository } from '../../../domain/repositories/actuators.repository';
import { ActuatorsMapper } from '../../mappers/sensor.mapper';
import { API_CONFIG, ApiEndpoints } from '../api.config';

@Injectable({ providedIn: 'root' })
export class HttpActuatorsRepository extends ActuatorsRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject(API_CONFIG);

  override getState(): Observable<ActuatorsState> {
    return this.http
      .get<unknown>(`${this.config.baseUrl}${ApiEndpoints.actuators}`)
      .pipe(map((raw) => ActuatorsMapper.fromJson(raw as object)));
  }

  override setIrrigation(active: boolean): Observable<ActuatorsState> {
    return this.http
      .post<unknown>(`${this.config.baseUrl}${ApiEndpoints.irrigation}`, {
        active,
      })
      .pipe(map((raw) => ActuatorsMapper.fromJson(raw as object)));
  }

  override setVentilation(active: boolean): Observable<ActuatorsState> {
    return this.http
      .post<unknown>(`${this.config.baseUrl}${ApiEndpoints.ventilation}`, {
        active,
      })
      .pipe(map((raw) => ActuatorsMapper.fromJson(raw as object)));
  }
}
