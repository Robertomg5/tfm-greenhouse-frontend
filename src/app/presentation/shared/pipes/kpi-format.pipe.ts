import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'kpiFormat', standalone: true })
export class KpiFormatPipe implements PipeTransform {
  transform(value: number | null | undefined, unit = '', decimals = 2): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return '—';
    }
    const formatted = Number(value).toLocaleString('es-ES', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return unit ? `${formatted} ${unit}` : formatted;
  }
}
