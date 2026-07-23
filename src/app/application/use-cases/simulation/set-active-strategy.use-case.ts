import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { LiveStrategy } from '../../../domain/entities/strategy.entity';
import { SimulationRepository } from '../../../domain/repositories/simulation.repository';

@Injectable({ providedIn: 'root' })
export class SetActiveStrategyUseCase {
  private readonly repo = inject(SimulationRepository);

  execute(
    strategy: LiveStrategy,
    parameters?: Record<string, unknown> | null,
  ): Observable<LiveStrategy> {
    return this.repo.setActiveStrategy(strategy, parameters);
  }
}
