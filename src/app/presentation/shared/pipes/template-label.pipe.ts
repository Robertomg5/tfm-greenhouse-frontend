import { Pipe, PipeTransform } from '@angular/core';
import {
  CUSTOM_TEMPLATE_METADATA,
  CustomTemplate,
} from '../../../domain/entities/strategy.entity';

@Pipe({ name: 'templateLabel', standalone: true })
export class TemplateLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '—';
    return CUSTOM_TEMPLATE_METADATA[value as CustomTemplate]?.label ?? value;
  }
}
