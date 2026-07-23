import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Scenario } from '../../../domain/entities/scenario.entity';
import { ScenariosRepository } from '../../../domain/repositories/scenarios.repository';

/**
 * Obtiene un escenario completo por su id, incluyendo las muestras
 * horarias (hourly samples) que no vienen en el listado ni en la
 * respuesta de ejecución, pero que sí devuelve GET /scenarios/{id}.
 */
@Injectable({ providedIn: 'root' })
export class GetScenarioByIdUseCase {
  private readonly repo = inject(ScenariosRepository);

  execute(id: string): Observable<Scenario> {
    return this.repo.getById(id);
  }
}
