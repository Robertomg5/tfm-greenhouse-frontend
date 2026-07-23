import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Sensor } from '../../../domain/entities/sensor.entity';
import { SensorsRepository } from '../../../domain/repositories/sensors.repository';

@Injectable({ providedIn: 'root' })
export class GetAllSensorsUseCase {
  private readonly repo = inject(SensorsRepository);

  execute(): Observable<Sensor[]> {
    return this.repo.getAll();
  }
}
