import {
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  EMPTY,
  Subject,
  catchError,
  combineLatest,
  finalize,
  interval,
  of,
  startWith,
  switchMap,
  take,
} from 'rxjs';
import { ActuatorsState } from '../../../domain/entities/actuator.entity';
import { GeoLocation } from '../../../domain/entities/geo-location.entity';
import { Sensor } from '../../../domain/entities/sensor.entity';
import {
  skyConditionFromCloudiness,
} from '../../../domain/entities/sky-condition.entity';
import {
  LIVE_STRATEGY_OPTIONS,
  LiveStrategy,
  PredefinedStrategy,
  STRATEGY_PARAM_CONFIG,
  liveStrategyLabel,
} from '../../../domain/entities/strategy.entity';
import { StrategyParameters } from '../../../domain/value-objects/strategy-parameters.vo';
import {
  PREDICTIVE_DEFAULTS,
  SCHEDULED_WINDOW_DEFAULTS,
  THRESHOLD_DEFAULTS_BY_STRATEGY,
} from '../../../domain/value-objects/strategy-defaults';
import { GetActuatorsStateUseCase } from '../../../application/use-cases/actuators/get-actuators-state.use-case';
import { ToggleIrrigationUseCase } from '../../../application/use-cases/actuators/toggle-irrigation.use-case';
import { ToggleVentilationUseCase } from '../../../application/use-cases/actuators/toggle-ventilation.use-case';
import { GetAllSensorsUseCase } from '../../../application/use-cases/sensors/get-all-sensors.use-case';
import { GetActiveStrategyUseCase } from '../../../application/use-cases/simulation/get-active-strategy.use-case';
import { GetLiveWeatherUseCase } from '../../../application/use-cases/simulation/get-live-weather.use-case';
import { RefillTankUseCase } from '../../../application/use-cases/simulation/refill-tank.use-case';
import { SetActiveStrategyUseCase } from '../../../application/use-cases/simulation/set-active-strategy.use-case';
import { SetLiveWeatherUseCase } from '../../../application/use-cases/simulation/set-live-weather.use-case';
import { GetCloudinessForecastUseCase } from '../../../application/use-cases/weather/get-cloudiness-forecast.use-case';
import { NormalizedHttpError } from '../../../infrastructure/interceptors/error-handling.interceptor';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { LocationInputComponent } from '../../shared/components/location-input/location-input.component';
import { SensorCardComponent } from '../../shared/components/sensor-card/sensor-card.component';
import { ThresholdParamsFormComponent } from '../custom-strategy/components/threshold-params-form/threshold-params-form.component';
import { ScheduledParamsFormComponent } from '../custom-strategy/components/scheduled-params-form/scheduled-params-form.component';
import { PredictiveParamsFormComponent } from '../custom-strategy/components/predictive-params-form/predictive-params-form.component';
import { ActuatorControlPanelComponent } from './components/actuator-control-panel/actuator-control-panel.component';
import { GreenhouseVisualizationComponent } from './components/greenhouse-visualization/greenhouse-visualization.component';
import {
  LiveChartComponent,
  LiveChartSnapshot,
} from './components/live-chart/live-chart.component';

const POLL_INTERVAL_MS = 5000;
const MAX_HISTORY = 60;

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    DecimalPipe,
    SensorCardComponent,
    LoadingSpinnerComponent,
    ActuatorControlPanelComponent,
    GreenhouseVisualizationComponent,
    LiveChartComponent,
    LocationInputComponent,
    ThresholdParamsFormComponent,
    ScheduledParamsFormComponent,
    PredictiveParamsFormComponent,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
})
export class DashboardPage implements OnInit {
  private readonly getSensors = inject(GetAllSensorsUseCase);
  private readonly getActuators = inject(GetActuatorsStateUseCase);
  private readonly toggleIrrigation = inject(ToggleIrrigationUseCase);
  private readonly toggleVentilation = inject(ToggleVentilationUseCase);
  private readonly getActiveStrategy = inject(GetActiveStrategyUseCase);
  private readonly setActiveStrategy = inject(SetActiveStrategyUseCase);
  private readonly refillTankUseCase = inject(RefillTankUseCase);
  private readonly getLiveWeather = inject(GetLiveWeatherUseCase);
  private readonly setLiveWeather = inject(SetLiveWeatherUseCase);
  private readonly getCloudiness = inject(GetCloudinessForecastUseCase);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly sensors = signal<Sensor[]>([]);
  readonly actuators = signal<ActuatorsState | null>(null);
  readonly history = signal<LiveChartSnapshot[]>([]);
  readonly loading = signal(true);
  readonly togglingActuator = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly strategyOptions = LIVE_STRATEGY_OPTIONS;
  readonly activeStrategy = signal<LiveStrategy>('threshold');
  readonly changingStrategy = signal(false);
  readonly activeStrategyLabel = computed(() =>
    liveStrategyLabel(this.activeStrategy()),
  );
  readonly isManual = computed(() => this.activeStrategy() === 'manual');

  // ── Estrategia seleccionada en el desplegable (para configurar) ──
  readonly selectedStrategy = signal<LiveStrategy>('threshold');
  readonly strategyParams = signal<StrategyParameters | null>(null);
  readonly paramFormValid = signal<boolean>(true);

  /** Descripción de la estrategia seleccionada (para el label informativo). */
  readonly selectedDescription = computed(
    () =>
      LIVE_STRATEGY_OPTIONS.find((o) => o.value === this.selectedStrategy())
        ?.description ?? '',
  );
  readonly selectedLabel = computed(() =>
    liveStrategyLabel(this.selectedStrategy()),
  );

  /** Tipo de formulario de parámetros de la estrategia seleccionada (o null). */
  readonly paramType = computed(() => {
    const s = this.selectedStrategy();
    return s === 'manual' ? null : STRATEGY_PARAM_CONFIG[s];
  });

  readonly thresholdDefaults = computed(() => {
    const s = this.selectedStrategy();
    return s === 'manual' ? undefined : THRESHOLD_DEFAULTS_BY_STRATEGY[s];
  });
  readonly scheduledDefaults = computed(() => SCHEDULED_WINDOW_DEFAULTS);
  readonly predictiveDefaults = computed(() => PREDICTIVE_DEFAULTS);

  /** ¿La estrategia seleccionada requiere configurar umbrales? */
  readonly needsParams = computed(() => this.paramType() !== null);

  // ── Depósito de agua ─────────────────────────────────────
  readonly waterLevel = computed(
    () => this.sensors().find((s) => s.name === 'water_level')?.value ?? 0,
  );
  readonly emptyTank = computed(() => this.waterLevel() <= 0);
  readonly refilling = signal(false);

  // ── Clima real por localización ──────────────────────────
  readonly cloudiness = signal<number>(0);
  readonly locationName = signal<string | null>(null);
  readonly settingWeather = signal(false);
  readonly skyCondition = computed(() =>
    this.locationName() ? skyConditionFromCloudiness(this.cloudiness()) : null,
  );

  private readonly refreshActuators$ = new Subject<void>();

  ngOnInit(): void {
    this.getActiveStrategy
      .execute()
      .pipe(
        take(1),
        catchError(() => EMPTY),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((strategy) => {
        this.activeStrategy.set(strategy);
        this.selectedStrategy.set(strategy);
        // Si la estrategia activa es parametrizable, el formulario debe
        // partir válido (con sus defaults) hasta que el usuario lo edite.
        this.paramFormValid.set(true);
      });

    // Restaura el clima activo (localización + nubosidad) si ya se fijó.
    this.getLiveWeather
      .execute()
      .pipe(
        take(1),
        catchError(() => EMPTY),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((weather) => {
        this.locationName.set(weather.location);
        this.cloudiness.set(weather.cloudiness);
      });

    interval(POLL_INTERVAL_MS)
      .pipe(
        startWith(0),
        switchMap(() =>
          combineLatest([
            this.getSensors.execute(),
            this.getActuators.execute(),
          ]).pipe(
            catchError((err: NormalizedHttpError) => {
              this.errorMessage.set(err.message);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(([sensors, actuators]) => {
        this.sensors.set(sensors);
        this.actuators.set(actuators);
        this.errorMessage.set(null);
        this.loading.set(false);
        this.pushHistory(sensors);
      });

    this.refreshActuators$
      .pipe(
        switchMap(() => this.getActuators.execute()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((state) => this.actuators.set(state));
  }

  onIrrigationToggle(active: boolean): void {
    // Sin agua en el depósito no se puede regar.
    if (active && this.emptyTank()) {
      this.snackBar.open(
        'El depósito está vacío. Rellénalo para poder activar el riego.',
        'Cerrar',
        { duration: 5000 },
      );
      this.refreshActuators$.next(); // revierte el switch a su estado real
      return;
    }

    this.togglingActuator.set(true);
    this.toggleIrrigation
      .execute(active)
      .pipe(
        take(1),
        catchError((err: NormalizedHttpError) => {
          this.snackBar.open(err.message, 'Cerrar', { duration: 5000 });
          this.refreshActuators$.next();
          return EMPTY;
        }),
        finalize(() => this.togglingActuator.set(false)),
      )
      .subscribe(() => this.refreshActuators$.next());
  }

  onVentilationToggle(active: boolean): void {
    this.togglingActuator.set(true);
    this.toggleVentilation
      .execute(active)
      .pipe(
        take(1),
        catchError((err: NormalizedHttpError) => {
          this.snackBar.open(err.message, 'Cerrar', { duration: 5000 });
          this.refreshActuators$.next();
          return EMPTY;
        }),
        finalize(() => this.togglingActuator.set(false)),
      )
      .subscribe(() => this.refreshActuators$.next());
  }

  refillTank(): void {
    this.refilling.set(true);
    this.refillTankUseCase
      .execute()
      .pipe(
        take(1),
        catchError((err: NormalizedHttpError) => {
          this.snackBar.open(err.message, 'Cerrar', { duration: 5000 });
          return EMPTY;
        }),
        finalize(() => this.refilling.set(false)),
      )
      .subscribe(() => {
        this.snackBar.open('Depósito rellenado al 100 %.', 'OK', {
          duration: 3000,
        });
      });
  }

  /**
   * Al elegir una estrategia en el desplegable: si no es parametrizable
   * (manual, nocturna, adaptativa, sin riego) se aplica al instante; si es
   * parametrizable (umbral/eco, programada, predictiva) se muestra el
   * formulario de umbrales y se aplica al pulsar «Aplicar estrategia».
   */
  onStrategySelect(strategy: LiveStrategy): void {
    this.selectedStrategy.set(strategy);
    this.strategyParams.set(null);

    const parameterizable =
      strategy !== 'manual' &&
      STRATEGY_PARAM_CONFIG[strategy as PredefinedStrategy] !== null;

    this.paramFormValid.set(!parameterizable);

    if (!parameterizable) {
      this.applyStrategy(strategy, null);
    }
  }

  onParamsChange(params: StrategyParameters | null): void {
    this.strategyParams.set(params);
  }

  onParamsValidityChange(valid: boolean): void {
    this.paramFormValid.set(valid);
  }

  /** Aplica la estrategia seleccionada con sus parámetros configurados. */
  applySelectedStrategy(): void {
    this.applyStrategy(this.selectedStrategy(), this.strategyParams());
  }

  private applyStrategy(
    strategy: LiveStrategy,
    params: StrategyParameters | null,
  ): void {
    const previous = this.activeStrategy();

    this.changingStrategy.set(true);
    this.activeStrategy.set(strategy); // optimista
    this.setActiveStrategy
      .execute(strategy, params ? ({ ...params } as Record<string, unknown>) : null)
      .pipe(
        take(1),
        catchError((err: NormalizedHttpError) => {
          this.activeStrategy.set(previous); // rollback
          this.snackBar.open(err.message, 'Cerrar', { duration: 5000 });
          return EMPTY;
        }),
        finalize(() => this.changingStrategy.set(false)),
      )
      .subscribe((applied) => {
        this.activeStrategy.set(applied);
        this.refreshActuators$.next();
        this.snackBar.open(
          `Estrategia activa: ${liveStrategyLabel(applied)}`,
          'OK',
          { duration: 3000 },
        );
      });
  }

  /**
   * Al elegir una población, obtiene su nubosidad prevista para hoy y la
   * envía al simulador, que la usa para atenuar la radiación solar en vivo.
   */
  onLocationChange(location: GeoLocation | null): void {
    if (!location) {
      this.settingWeather.set(true);
      this.setLiveWeather
        .execute(null, 0)
        .pipe(
          take(1),
          catchError(() => EMPTY),
          finalize(() => this.settingWeather.set(false)),
        )
        .subscribe(() => {
          this.locationName.set(null);
          this.cloudiness.set(0);
        });
      return;
    }

    this.settingWeather.set(true);
    this.getCloudiness
      .execute(location, 1)
      .pipe(
        take(1),
        // La previsión de hoy es el primer valor del array.
        switchMap((daily) =>
          this.setLiveWeather.execute(
            location.displayName,
            daily[0] ?? 0,
          ),
        ),
        catchError((err: NormalizedHttpError) => {
          this.snackBar.open(
            'No se pudo obtener el tiempo de esa localización.',
            'Cerrar',
            { duration: 5000 },
          );
          return EMPTY;
        }),
        finalize(() => this.settingWeather.set(false)),
      )
      .subscribe((weather) => {
        this.locationName.set(weather.location);
        this.cloudiness.set(weather.cloudiness);
        const sky = skyConditionFromCloudiness(weather.cloudiness);
        this.snackBar.open(
          `${location.displayName}: ${sky.label} (${Math.round(weather.cloudiness * 100)} % nubosidad).`,
          'OK',
          { duration: 4000 },
        );
      });
  }

  private pushHistory(sensors: Sensor[]): void {
    const next: LiveChartSnapshot = {
      timestamp: new Date(),
      sensors,
    };
    const buffer = [...this.history(), next];
    if (buffer.length > MAX_HISTORY) buffer.shift();
    this.history.set(buffer);
  }
}
