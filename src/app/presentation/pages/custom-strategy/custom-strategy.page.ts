import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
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
import { GetCustomTemplatesUseCase } from '../../../application/use-cases/scenarios/get-custom-templates.use-case';
import { RunCustomScenarioUseCase } from '../../../application/use-cases/scenarios/run-custom-scenario.use-case';
import { GetCloudinessForecastUseCase } from '../../../application/use-cases/weather/get-cloudiness-forecast.use-case';
import { GeoLocation } from '../../../domain/entities/geo-location.entity';
import { Scenario } from '../../../domain/entities/scenario.entity';
import { CustomTemplate } from '../../../domain/entities/strategy.entity';
import {
  PredictiveParameters,
  ScheduledParameters,
  ThresholdParameters,
} from '../../../domain/value-objects/strategy-parameters.vo';
import { NormalizedHttpError } from '../../../infrastructure/interceptors/error-handling.interceptor';
import { KpiDisplayComponent } from '../../shared/components/kpi-display/kpi-display.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { LocationInputComponent } from '../../shared/components/location-input/location-input.component';
import { PredictiveParamsFormComponent } from './components/predictive-params-form/predictive-params-form.component';
import { ScheduledParamsFormComponent } from './components/scheduled-params-form/scheduled-params-form.component';
import { TemplateSelectorComponent } from './components/template-selector/template-selector.component';
import { ThresholdParamsFormComponent } from './components/threshold-params-form/threshold-params-form.component';
import {
  VentilationFormValue,
  VentilationParamsFormComponent,
} from './components/ventilation-params-form/ventilation-params-form.component';
import { DurationSelectorComponent } from '../simulation/components/duration-selector/duration-selector.component';

type StrategyParams =
  | ThresholdParameters
  | ScheduledParameters
  | PredictiveParameters;

interface WeatherContext {
  location: string | null;
  cloudiness: number[] | null;
}

@Component({
  selector: 'app-custom-strategy-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    TemplateSelectorComponent,
    ThresholdParamsFormComponent,
    ScheduledParamsFormComponent,
    PredictiveParamsFormComponent,
    VentilationParamsFormComponent,
    DurationSelectorComponent,
    LocationInputComponent,
    LoadingSpinnerComponent,
    KpiDisplayComponent,
  ],
  templateUrl: './custom-strategy.page.html',
  styleUrl: './custom-strategy.page.scss',
})
export class CustomStrategyPage implements OnInit {
  private readonly templatesUseCase = inject(GetCustomTemplatesUseCase);
  private readonly runUseCase = inject(RunCustomScenarioUseCase);
  private readonly getCloudiness = inject(GetCloudinessForecastUseCase);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly nameControl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(2)],
  });

  readonly template = signal<CustomTemplate | null>(null);
  readonly durationDays = signal<number>(7);
  readonly location = signal<GeoLocation | null>(null);
  readonly parameters = signal<StrategyParams | null>(null);
  readonly parametersValid = signal<boolean>(false);
  readonly ventilation = signal<VentilationFormValue | null>(null);
  readonly ventilationValid = signal<boolean>(true);

  readonly templatesLoading = signal<boolean>(true);
  readonly templatesAvailable = signal<boolean>(false);
  readonly running = signal<boolean>(false);
  readonly result = signal<Scenario | null>(null);

  readonly canRun = computed(
    () =>
      this.template() !== null &&
      this.parameters() !== null &&
      this.parametersValid() &&
      this.ventilationValid() &&
      this.nameControl.valid &&
      !this.running(),
  );

  ngOnInit(): void {
    this.templatesUseCase
      .execute()
      .pipe(
        take(1),
        catchError((err: NormalizedHttpError) => {
          this.snackBar.open(err.message, 'Cerrar', { duration: 6000 });
          return EMPTY;
        }),
        finalize(() => this.templatesLoading.set(false)),
      )
      .subscribe(() => this.templatesAvailable.set(true));
  }

  onTemplateChange(template: CustomTemplate): void {
    this.template.set(template);
    this.parameters.set(null);
    this.parametersValid.set(false);
  }

  onDurationChange(days: number): void {
    this.durationDays.set(days);
  }

  onLocationChange(location: GeoLocation | null): void {
    this.location.set(location);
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

  onParametersChange(params: StrategyParams | null): void {
    this.parameters.set(params);
  }

  onParametersValidityChange(valid: boolean): void {
    this.parametersValid.set(valid);
  }

  onVentilationChange(value: VentilationFormValue | null): void {
    this.ventilation.set(value);
  }

  onVentilationValidityChange(valid: boolean): void {
    this.ventilationValid.set(valid);
  }

  execute(): void {
    const template = this.template();
    const params = this.parameters();
    if (!template || !params) return;

    this.running.set(true);
    this.result.set(null);

    this.resolveWeather()
      .pipe(
        switchMap(({ location, cloudiness }) =>
          this.runUseCase.execute({
            name: this.nameControl.value.trim(),
            template,
            durationDays: this.durationDays(),
            parameters: params,
            ventilation: this.ventilation(),
            location,
            cloudiness,
          }),
        ),
        take(1),
        catchError((err: NormalizedHttpError) => {
          this.snackBar.open(err.message, 'Cerrar', { duration: 7000 });
          return EMPTY;
        }),
        finalize(() => this.running.set(false)),
      )
      .subscribe((scenario) => {
        this.result.set(scenario);
        this.snackBar.open('Estrategia personalizada ejecutada.', 'OK', {
          duration: 3500,
        });
      });
  }

  goToComparison(): void {
    this.router.navigate(['/comparison']);
  }
}
