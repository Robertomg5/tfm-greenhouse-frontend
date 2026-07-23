import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Scenario } from '../../../domain/entities/scenario.entity';
import { ScenariosRepository } from '../../../domain/repositories/scenarios.repository';
import { RunScenarioDto } from '../../dto/run-scenario.dto';

@Injectable({ providedIn: 'root' })
export class RunPredefinedScenarioUseCase {
  private readonly repo = inject(ScenariosRepository);

  execute(dto: RunScenarioDto): Observable<Scenario> {
    return this.repo.runPredefined({
      strategy: dto.strategy,
      durationDays: dto.durationDays,
      parameters: dto.parameters ?? null,
      location: dto.location ?? null,
      cloudiness: dto.cloudiness ?? null,
    });
  }
}
