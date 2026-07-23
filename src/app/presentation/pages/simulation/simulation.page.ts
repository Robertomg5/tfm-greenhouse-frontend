import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import {
  EMPTY,
  Observable,
  catchError,
  finalize,
  map,
  of,
  switchMap,
  take,
} from 'rxjs';
import { GetScenarioByIdUseCase } from '../../../application/use-cases/scenarios/get-scenario-by-id.use-case';
import { RunPredefinedScenarioUseCase } from '../../../application/use-cases/scenarios/run-predefined-scenario.use-case';
import { GetCloudinessForecastUseCase } from '../../../application/use-cases/weather/get-cloudiness-forecast.use-case';
import { ScenarioPdfService } from '../../../infrastructure/reporting/scenario-pdf.service';
import { GeoLocation } from '../../../domain/entities/geo-location.entity';
import { Scenario } from '../../../domain/entities/scenario.entity';
import {
  PREDEFINED_STRATEGIES,
  PredefinedStrategy,
  STRATEGY_METADATA,
  STRATEGY_PARAM_CONFIG,
} from '../../../domain/entities/strategy.entity';
import { StrategyParameters } from '../../../domain/value-objects/strategy-parameters.vo';
import {
  PREDICTIVE_DEFAULTS,
  SCHEDULED_WINDOW_DEFAULTS,
  THRESHOLD_DEFAULTS_BY_STRATEGY,
} from '../../../domain/value-objects/strategy-defaults';
import { NormalizedHttpError } from '../../../infrastructure/interceptors/error-handling.interceptor';
import { KpiDisplayComponent } from '../../shared/components/kpi-display/kpi-display.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { LocationInputComponent } from '../../shared/components/location-input/location-input.component';
import { ThresholdParamsFormComponent } from '../custom-strategy/components/threshold-params-form/threshold-params-form.component';
import { ScheduledParamsFormComponent } from '../custom-strategy/components/scheduled-params-form/scheduled-params-form.component';
import { PredictiveParamsFormComponent } from '../custom-strategy/components/predictive-params-form/predictive-params-form.component';
import { DurationSelectorComponent } from './components/duration-selector/duration-selector.component';
import { StrategyCardComponent } from './components/strategy-card/strategy-card.component';

interface WeatherContext {
  location: string | null;
  cloudiness: number[] | null;
}

@Component({
  selector: 'app-simulation-page',
  standalone: true,
  imports: [
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    StrategyCardComponent,
    DurationSelectorComponent,
    LocationInputComponent,
    LoadingSpinnerComponent,
    KpiDisplayComponent,
    ThresholdParamsFormComponent,
    ScheduledParamsFormComponent,
    PredictiveParamsFormComponent,
  ],
  templateUrl: './simulation.page.html',
  styleUrl: './simulation.page.scss',
})
export class SimulationPage {
  private readonly runUseCase = inject(RunPredefinedScenarioUseCase);
  private readonly getByIdUseCase = inject(GetScenarioByIdUseCase);
  private readonly getCloudiness = inject(GetCloudinessForecastUseCase);
  private readonly pdfService = inject(ScenarioPdfService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly strategies = PREDEFINED_STRATEGIES.map((id) => STRATEGY_METADATA[id]);
  readonly selectedStrategy = signal<PredefinedStrategy | null>(null);
  readonly durationDays = signal<number>(7);
  readonly location = signal<GeoLocation | null>(null);
  readonly running = signal<boolean>(false);
  readonly result = signal<Scenario | null>(null);
  readonly generatingPdf = signal<boolean>(false);

  readonly strategyParams = signal<StrategyParameters | null>(null);
  readonly paramFormValid = signal<boolean>(true);

  readonly paramType = computed(() => {
    const s = this.selectedStrategy();
    return s ? STRATEGY_PARAM_CONFIG[s] : null;
  });

  readonly thresholdDefaults = computed(() => {
    const s = this.selectedStrategy();
    return s ? THRESHOLD_DEFAULTS_BY_STRATEGY[s] : undefined;
  });

  readonly scheduledDefaults = computed(() => SCHEDULED_WINDOW_DEFAULTS);

  readonly predictiveDefaults = computed(() => PREDICTIVE_DEFAULTS);

  selectStrategy(id: PredefinedStrategy): void {
    this.selectedStrategy.set(id);
    this.strategyParams.set(null);
    this.paramFormValid.set(!STRATEGY_PARAM_CONFIG[id]);
  }

  onDurationChange(days: number): void {
    this.durationDays.set(days);
  }

  onLocationChange(location: GeoLocation | null): void {
    this.location.set(location);
  }

  onParamsChange(params: StrategyParameters | null): void {
    this.strategyParams.set(params);
  }

  onParamsValidityChange(valid: boolean): void {
    this.paramFormValid.set(valid);
  }

  private resolveWeather(): Observable<WeatherContext> {
    const loc = this.location();
    if (!loc) return of({ location: null, cloudiness: null });

    return this.getCloudiness.execute(loc, this.durationDays()).pipe(
      map((cloudiness) => ({ location: loc.displayName, cloudiness })),
      catchError(() => {
        this.snackBar.open(
          'No se pudo obtener el tiempo; se usó cielo despejado.',
          'OK',
          { duration: 4000 },
        );
        return of<WeatherContext>({ location: loc.displayName, cloudiness: null });
      }),
    );
  }

  canRun(): boolean {
    return !!this.selectedStrategy() && !this.running() && this.paramFormValid();
  }

  execute(): void {
    const strategy = this.selectedStrategy();
    if (!strategy) return;

    this.running.set(true);
    this.result.set(null);

    const params = this.strategyParams();

    this.resolveWeather()
      .pipe(
        switchMap(({ location, cloudiness }) =>
          this.runUseCase.execute({
            strategy,
            durationDays: this.durationDays(),
            parameters: params ? ({ ...params } as Record<string, unknown>) : null,
            location,
            cloudiness,
          }),
        ),
        take(1),
        catchError((err: NormalizedHttpError) => {
          this.snackBar.open(err.message, 'Cerrar', { duration: 6000 });
          return EMPTY;
        }),
        finalize(() => this.running.set(false)),
      )
      .subscribe((scenario) => {
        this.result.set(scenario);
        this.snackBar.open('Simulación ejecutada con éxito.', 'OK', {
          duration: 3500,
        });
      });
  }

  goToComparison(): void {
    this.router.navigate(['/comparison']);
  }

  downloadPdf(): void {
    const current = this.result();
    if (!current || this.generatingPdf()) return;

    this.generatingPdf.set(true);
    this.getByIdUseCase
      .execute(current.id)
      .pipe(
        take(1),
        catchError(() => of(current)),
        finalize(() => this.generatingPdf.set(false)),
      )
      .subscribe((full) => {
        this.pdfService.generate(full);
        this.snackBar.open('Informe PDF generado.', 'OK', { duration: 3000 });
      });
  }
}
