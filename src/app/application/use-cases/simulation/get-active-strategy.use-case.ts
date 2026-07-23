import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { LiveStrategy } from '../../../domain/entities/strategy.entity';
import { SimulationRepository } from '../../../domain/repositories/simulation.repository';

@Injectable({ providedIn: 'root' })
export class GetActiveStrategyUseCase {
  private readonly repo = inject(SimulationRepository);

  execute(): Observable<LiveStrategy> {
    return this.repo.getActiveStrategy();
  }
}
