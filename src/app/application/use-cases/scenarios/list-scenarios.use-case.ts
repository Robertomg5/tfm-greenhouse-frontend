import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Scenario } from '../../../domain/entities/scenario.entity';
import { ScenariosRepository } from '../../../domain/repositories/scenarios.repository';

@Injectable({ providedIn: 'root' })
export class ListScenariosUseCase {
  private readonly repo = inject(ScenariosRepository);

  execute(): Observable<Scenario[]> {
    return this.repo.list();
  }
}
