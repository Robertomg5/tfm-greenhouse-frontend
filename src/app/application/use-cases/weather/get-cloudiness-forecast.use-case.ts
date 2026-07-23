import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { GeoLocation } from '../../../domain/entities/geo-location.entity';
import { WeatherRepository } from '../../../domain/repositories/weather.repository';

@Injectable({ providedIn: 'root' })
export class GetCloudinessForecastUseCase {
  private readonly repo = inject(WeatherRepository);

  execute(location: GeoLocation, days: number): Observable<number[]> {
    return this.repo.getDailyCloudiness(
      location.latitude,
      location.longitude,
      days,
    );
  }
}
