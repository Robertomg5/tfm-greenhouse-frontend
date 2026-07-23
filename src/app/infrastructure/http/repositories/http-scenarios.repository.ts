import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  Scenario,
  ScenarioComparison,
} from '../../../domain/entities/scenario.entity';
import {
  CustomTemplateSchemas,
  RunCustomRequest,
  RunPredefinedRequest,
  ScenariosRepository,
} from '../../../domain/repositories/scenarios.repository';
import { ScenarioMapper } from '../../mappers/scenario.mapper';
import {
  serializeParamsForTemplate,
  serializePredefinedStrategyParams,
} from '../strategy-params.serializer';
import { API_CONFIG, ApiEndpoints } from '../api.config';

@Injectable({ providedIn: 'root' })
export class HttpScenariosRepository extends ScenariosRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject(API_CONFIG);

  override list(): Observable<Scenario[]> {
    return this.http
      .get<unknown>(`${this.config.baseUrl}${ApiEndpoints.scenariosList}`)
      .pipe(map((raw) => ScenarioMapper.listFromJson(raw)));
  }

  override getById(id: string): Observable<Scenario> {
    return this.http
      .get<unknown>(`${this.config.baseUrl}${ApiEndpoints.scenarioById(id)}`)
      .pipe(map((raw) => ScenarioMapper.fromJson(raw as object)));
  }

  override compare(): Observable<ScenarioComparison> {
    return this.http
      .get<unknown>(`${this.config.baseUrl}${ApiEndpoints.scenariosCompare}`)
      .pipe(map((raw) => ScenarioMapper.comparisonFromJson(raw)));
  }

  override runPredefined(request: RunPredefinedRequest): Observable<Scenario> {
    const body: Record<string, unknown> = {
      strategy: request.strategy,
      duration_days: request.durationDays,
      location: request.location ?? null,
      cloudiness: request.cloudiness ?? null,
    };
    if (request.parameters) {
      body['parameters'] = serializePredefinedStrategyParams(
        request.strategy,
        request.parameters,
      );
    }
    return this.http
      .post<unknown>(`${this.config.baseUrl}${ApiEndpoints.scenariosRun}`, body)
      .pipe(map((raw) => ScenarioMapper.fromJson(raw as object)));
  }

  override runCustom(request: RunCustomRequest): Observable<Scenario> {
    const body: Record<string, unknown> = {
      name: request.name,
      template: request.template,
      duration_days: request.durationDays,
      parameters: serializeParamsForTemplate(
        request.template,
        request.parameters as unknown as Record<string, unknown>,
      ),
      location: request.location ?? null,
      cloudiness: request.cloudiness ?? null,
    };
    if (request.ventilation) {
      body['ventilation'] = {
        temp_on: request.ventilation.tempOn,
        temp_off: request.ventilation.tempOff,
      };
    }
    return this.http
      .post<unknown>(
        `${this.config.baseUrl}${ApiEndpoints.scenariosRunCustom}`,
        body,
      )
      .pipe(map((raw) => ScenarioMapper.fromJson(raw as object)));
  }

  override exportCsv(id: string): Observable<Blob> {
    return this.http.get(
      `${this.config.baseUrl}${ApiEndpoints.scenarioExportCsv(id)}`,
      { responseType: 'blob' },
    );
  }

  override getCustomTemplates(): Observable<CustomTemplateSchemas> {
    return this.http.get<CustomTemplateSchemas>(
      `${this.config.baseUrl}${ApiEndpoints.scenariosCustomTemplates}`,
    );
  }
}
