import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ScenarioComparison } from '../../../domain/entities/scenario.entity';
import { ScenariosRepository } from '../../../domain/repositories/scenarios.repository';

@Injectable({ providedIn: 'root' })
export class CompareScenariosUseCase {
  private readonly repo = inject(ScenariosRepository);

  execute(): Observable<ScenarioComparison> {
    return this.repo.compare();
  }
}
