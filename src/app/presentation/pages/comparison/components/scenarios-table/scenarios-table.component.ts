import { DatePipe, DecimalPipe } from '@angular/common';
import {
  AfterViewInit,
  Component,
  EventEmitter,
  Output,
  ViewChild,
  effect,
  input,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Scenario } from '../../../../../domain/entities/scenario.entity';
import { StrategyLabelPipe } from '../../../../shared/pipes/strategy-label.pipe';
import { TemplateLabelPipe } from '../../../../shared/pipes/template-label.pipe';

@Component({
  selector: 'app-scenarios-table',
  standalone: true,
  imports: [
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatCheckboxModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatTooltipModule,
    DecimalPipe,
    DatePipe,
    StrategyLabelPipe,
    TemplateLabelPipe,
  ],
  templateUrl: './scenarios-table.component.html',
  styleUrl: './scenarios-table.component.scss',
})
export class ScenariosTableComponent implements AfterViewInit {
  readonly scenarios = input.required<Scenario[]>();
  readonly selectedIds = input<ReadonlySet<string>>(new Set());
  readonly pdfLoadingId = input<string | null>(null);

  @Output() selectionToggle = new EventEmitter<string>();
  @Output() exportCsv = new EventEmitter<string>();
  @Output() exportPdf = new EventEmitter<string>();

  readonly dataSource = new MatTableDataSource<Scenario>([]);

  @ViewChild(MatSort) private sort!: MatSort;
  @ViewChild(MatPaginator) private paginator!: MatPaginator;

  readonly displayedColumns = [
    'select',
    'name',
    'strategy',
    'template',
    'location',
    'duration',
    'water',
    'growth',
    'efficiency',
    'stress',
    'createdAt',
    'actions',
  ];

  readonly pageSizeOptions = [5, 10, 25, 50, 100];

  constructor() {
    // Filtra solo por nombre (insensible a mayúsculas/acentos básicos).
    this.dataSource.filterPredicate = (scenario, filter) =>
      scenario.name.toLowerCase().includes(filter);

    // Mapea cada columna a su valor ordenable (los KPIs están anidados).
    this.dataSource.sortingDataAccessor = (scenario, columnId) => {
      switch (columnId) {
        case 'name':
          return scenario.name.toLowerCase();
        case 'strategy':
          return scenario.strategy;
        case 'template':
          return scenario.template ?? '';
        case 'location':
          return scenario.location ?? '';
        case 'duration':
          return scenario.durationDays;
        case 'water':
          return scenario.kpis.totalWaterLiters;
        case 'growth':
          return scenario.kpis.finalCropGrowth;
        case 'efficiency':
          return scenario.kpis.waterEfficiency;
        case 'stress':
          return scenario.kpis.waterStressHours;
        case 'createdAt':
          return scenario.createdAt.getTime();
        default:
          return '';
      }
    };

    // Mantiene el dataSource sincronizado con la entrada de signals.
    effect(() => {
      this.dataSource.data = this.scenarios();
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  applyNameFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dataSource.filter = value.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  isSelected(id: string): boolean {
    return this.selectedIds().has(id);
  }

  onToggle(id: string): void {
    this.selectionToggle.emit(id);
  }

  onExport(id: string): void {
    this.exportCsv.emit(id);
  }

  onExportPdf(id: string): void {
    this.exportPdf.emit(id);
  }
}
