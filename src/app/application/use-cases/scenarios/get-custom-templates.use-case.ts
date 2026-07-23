import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CustomTemplateSchemas,
  ScenariosRepository,
} from '../../../domain/repositories/scenarios.repository';

@Injectable({ providedIn: 'root' })
export class GetCustomTemplatesUseCase {
  private readonly repo = inject(ScenariosRepository);

  execute(): Observable<CustomTemplateSchemas> {
    return this.repo.getCustomTemplates();
  }
}
