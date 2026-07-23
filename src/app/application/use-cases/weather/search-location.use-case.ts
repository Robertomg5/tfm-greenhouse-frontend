import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { GeoLocation } from '../../../domain/entities/geo-location.entity';
import { WeatherRepository } from '../../../domain/repositories/weather.repository';

@Injectable({ providedIn: 'root' })
export class SearchLocationUseCase {
  private readonly repo = inject(WeatherRepository);

  execute(query: string): Observable<GeoLocation[]> {
    return this.repo.search(query);
  }
}
