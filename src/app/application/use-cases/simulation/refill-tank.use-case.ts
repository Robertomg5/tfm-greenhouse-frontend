import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { SimulationRepository } from '../../../domain/repositories/simulation.repository';

@Injectable({ providedIn: 'root' })
export class RefillTankUseCase {
  private readonly repo = inject(SimulationRepository);

  /** Rellena el depósito de agua al 100 %; devuelve el nuevo nivel. */
  execute(): Observable<number> {
    return this.repo.refillTank();
  }
}
