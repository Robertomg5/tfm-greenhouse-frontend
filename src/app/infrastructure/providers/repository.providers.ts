import { Provider } from '@angular/core';
import { ActuatorsRepository } from '../../domain/repositories/actuators.repository';
import { ScenariosRepository } from '../../domain/repositories/scenarios.repository';
import { SensorsRepository } from '../../domain/repositories/sensors.repository';
import { SimulationRepository } from '../../domain/repositories/simulation.repository';
import { WeatherRepository } from '../../domain/repositories/weather.repository';
import { HttpActuatorsRepository } from '../http/repositories/http-actuators.repository';
import { HttpScenariosRepository } from '../http/repositories/http-scenarios.repository';
import { HttpSensorsRepository } from '../http/repositories/http-sensors.repository';
import { HttpSimulationRepository } from '../http/repositories/http-simulation.repository';
import { OpenMeteoWeatherRepository } from '../http/weather/open-meteo-weather.repository';

export const REPOSITORY_PROVIDERS: Provider[] = [
  { provide: SensorsRepository, useClass: HttpSensorsRepository },
  { provide: ActuatorsRepository, useClass: HttpActuatorsRepository },
  { provide: ScenariosRepository, useClass: HttpScenariosRepository },
  { provide: SimulationRepository, useClass: HttpSimulationRepository },
  { provide: WeatherRepository, useClass: OpenMeteoWeatherRepository },
];
