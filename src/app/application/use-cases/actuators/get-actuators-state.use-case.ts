import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ActuatorsState } from '../../../domain/entities/actuator.entity';
import { ActuatorsRepository } from '../../../domain/repositories/actuators.repository';

@Injectable({ providedIn: 'root' })
export class GetActuatorsStateUseCase {
  private readonly repo = inject(ActuatorsRepository);

  execute(): Observable<ActuatorsState> {
    return this.repo.getState();
  }
}
