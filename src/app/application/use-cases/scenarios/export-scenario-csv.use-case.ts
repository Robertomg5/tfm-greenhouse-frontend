import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ScenariosRepository } from '../../../domain/repositories/scenarios.repository';

@Injectable({ providedIn: 'root' })
export class ExportScenarioCsvUseCase {
  private readonly repo = inject(ScenariosRepository);

  execute(scenarioId: string): Observable<Blob> {
    return this.repo.exportCsv(scenarioId);
  }
}
