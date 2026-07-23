import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface ApiConfig {
  baseUrl: string;
}

export const API_CONFIG = new InjectionToken<ApiConfig>('API_CONFIG', {
  providedIn: 'root',
  factory: () => ({ baseUrl: environment.apiUrl }),
});

export const ApiEndpoints = {
  status: '/status',
  simulationStrategy: '/simulation/strategy',
  simulationTankRefill: '/simulation/tank/refill',
  simulationWeather: '/simulation/weather',
  sensors: '/sensors',
  sensorByName: (name: string) => `/sensors/${name}`,
  actuators: '/actuators',
  irrigation: '/actuators/irrigation',
  ventilation: '/actuators/ventilation',
  scenariosRun: '/scenarios/run',
  scenariosRunCustom: '/scenarios/run-custom',
  scenariosList: '/scenarios',
  scenariosCompare: '/scenarios/compare',
  scenarioById: (id: string) => `/scenarios/${id}`,
  scenarioExportCsv: (id: string) => `/scenarios/${id}/export/csv`,
  scenariosCustomTemplates: '/scenarios/custom/templates',
} as const;
