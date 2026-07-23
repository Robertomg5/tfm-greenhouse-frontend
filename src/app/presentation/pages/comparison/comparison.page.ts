import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EMPTY, catchError, finalize, of, take } from 'rxjs';
import { ExportScenarioCsvUseCase } from '../../../application/use-cases/scenarios/export-scenario-csv.use-case';
import { GetScenarioByIdUseCase } from '../../../application/use-cases/scenarios/get-scenario-by-id.use-case';
import { ListScenariosUseCase } from '../../../application/use-cases/scenarios/list-scenarios.use-case';
import { Scenario } from '../../../domain/entities/scenario.entity';
import { ScenarioPdfService } from '../../../infrastructure/reporting/scenario-pdf.service';
import { NormalizedHttpError } from '../../../infrastructure/interceptors/error-handling.interceptor';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { KpiBarChartComponent } from './components/kpi-bar-chart/kpi-bar-chart.component';
import { ScenariosTableComponent } from './components/scenarios-table/scenarios-table.component';

type StrategyFilter = 'all' | 'predefined' | 'custom';

@Component({
  selector: 'app-comparison-page',
  standalone: true,
  imports: [
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    ScenariosTableComponent,
    KpiBarChartComponent,
    LoadingSpinnerComponent,
  ],
  templateUrl: './comparison.page.html',
  styleUrl: './comparison.page.scss',
})
export class ComparisonPage implements OnInit {
  private readonly listUseCase = inject(ListScenariosUseCase);
  private readonly exportUseCase = inject(ExportScenarioCsvUseCase);
  private readonly getByIdUseCase = inject(GetScenarioByIdUseCase);
  private readonly pdfService = inject(ScenarioPdfService);
  private readonly snackBar = inject(MatSnackBar);

  readonly scenarios = signal<Scenario[]>([]);
  readonly loading = signal<boolean>(true);
  readonly filter = signal<StrategyFilter>('all');
  readonly selectedIds = signal<Set<string>>(new Set());
  readonly pdfLoadingId = signal<string | null>(null);

  readonly filteredScenarios = computed(() => {
    const current = this.filter();
    const list = this.scenarios();
    if (current === 'all') return list;
    if (current === 'custom') return list.filter((s) => s.isCustom);
    return list.filter((s) => !s.isCustom);
  });

  readonly comparedScenarios = computed(() =>
    this.filteredScenarios().filter((s) => this.selectedIds().has(s.id)),
  );

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.loading.set(true);
    this.listUseCase
      .execute()
      .pipe(
        take(1),
        catchError((err: NormalizedHttpError) => {
          this.snackBar.open(err.message, 'Cerrar', { duration: 6000 });
          return EMPTY;
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((scenarios) => this.scenarios.set(scenarios));
  }

  setFilter(value: StrategyFilter): void {
    this.filter.set(value);
  }

  toggleSelection(id: string): void {
    const next = new Set(this.selectedIds());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.selectedIds.set(next);
  }

  clearSelection(): void {
    this.selectedIds.set(new Set());
  }

  selectAll(): void {
    this.selectedIds.set(new Set(this.filteredScenarios().map((s) => s.id)));
  }

  exportCsv(id: string): void {
    const scenario = this.scenarios().find((s) => s.id === id);
    this.exportUseCase
      .execute(id)
      .pipe(
        take(1),
        catchError((err: NormalizedHttpError) => {
          this.snackBar.open(err.message, 'Cerrar', { duration: 6000 });
          return EMPTY;
        }),
      )
      .subscribe((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${scenario?.name ?? `scenario-${id}`}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      });
  }

  exportPdf(id: string): void {
    if (this.pdfLoadingId()) return;
    const fallback = this.scenarios().find((s) => s.id === id);

    this.pdfLoadingId.set(id);
    // Se recupera el escenario completo (con muestras horarias) para la gráfica;
    // si falla, se usa la versión del listado (sin gráfica de evolución).
    this.getByIdUseCase
      .execute(id)
      .pipe(
        take(1),
        catchError(() => of(fallback ?? null)),
        finalize(() => this.pdfLoadingId.set(null)),
      )
      .subscribe((scenario) => {
        if (!scenario) return;
        this.pdfService.generate(scenario);
        this.snackBar.open('Informe PDF generado.', 'OK', { duration: 3000 });
      });
  }
}
