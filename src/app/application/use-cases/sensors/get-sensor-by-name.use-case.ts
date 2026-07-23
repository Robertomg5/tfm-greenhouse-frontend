import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Sensor, SensorName } from '../../../domain/entities/sensor.entity';
import { SensorsRepository } from '../../../domain/repositories/sensors.repository';

@Injectable({ providedIn: 'root' })
export class GetSensorByNameUseCase {
  private readonly repo = inject(SensorsRepository);

  execute(name: SensorName): Observable<Sensor> {
    return this.repo.getByName(name);
  }
}
