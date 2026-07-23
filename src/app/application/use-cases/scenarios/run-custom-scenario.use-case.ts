import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Scenario } from '../../../domain/entities/scenario.entity';
import { ScenariosRepository } from '../../../domain/repositories/scenarios.repository';
import { VentilationConfig } from '../../../domain/value-objects/ventilation-config.vo';
import { RunCustomScenarioDto } from '../../dto/run-custom-scenario.dto';

@Injectable({ providedIn: 'root' })
export class RunCustomScenarioUseCase {
  private readonly repo = inject(ScenariosRepository);

  execute(dto: RunCustomScenarioDto): Observable<Scenario> {
    const ventilation = dto.ventilation
      ? new VentilationConfig(dto.ventilation.tempOn, dto.ventilation.tempOff)
      : null;

    return this.repo.runCustom({
      name: dto.name,
      template: dto.template,
      durationDays: dto.durationDays,
      parameters: dto.parameters,
      ventilation,
      location: dto.location ?? null,
      cloudiness: dto.cloudiness ?? null,
    });
  }
}
