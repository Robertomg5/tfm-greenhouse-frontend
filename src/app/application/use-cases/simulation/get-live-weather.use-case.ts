import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  LiveWeather,
  SimulationRepository,
} from '../../../domain/repositories/simulation.repository';

@Injectable({ providedIn: 'root' })
export class GetLiveWeatherUseCase {
  private readonly repo = inject(SimulationRepository);

  /** Consulta el clima activo de la simulación en vivo. */
  execute(): Observable<LiveWeather> {
    return this.repo.getWeather();
  }
}
