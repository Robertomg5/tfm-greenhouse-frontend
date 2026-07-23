import { Pipe, PipeTransform } from '@angular/core';
import {
  PredefinedStrategy,
  STRATEGY_METADATA,
} from '../../../domain/entities/strategy.entity';

@Pipe({ name: 'strategyLabel', standalone: true })
export class StrategyLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '—';
    if (value === 'custom') return 'Personalizada';
    const meta = STRATEGY_METADATA[value as PredefinedStrategy];
    return meta ? meta.label : value;
  }
}
