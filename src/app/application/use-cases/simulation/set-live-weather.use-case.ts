import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  LiveWeather,
  SimulationRepository,
} from '../../../domain/repositories/simulation.repository';

@Injectable({ providedIn: 'root' })
export class SetLiveWeatherUseCase {
  private readonly repo = inject(SimulationRepository);

  /** Fija la localización del invernadero y su nubosidad prevista para hoy. */
  execute(location: string | null, cloudiness: number): Observable<LiveWeather> {
    return this.repo.setWeather(location, cloudiness);
  }
}
