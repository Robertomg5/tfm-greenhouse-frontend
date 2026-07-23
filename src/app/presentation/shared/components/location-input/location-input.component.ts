import { Component, DestroyRef, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  filter,
  finalize,
  of,
  switchMap,
} from 'rxjs';
import { GeoLocation } from '../../../../domain/entities/geo-location.entity';
import { SearchLocationUseCase } from '../../../../application/use-cases/weather/search-location.use-case';

@Component({
  selector: 'app-location-input',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './location-input.component.html',
  styleUrl: './location-input.component.scss',
})
export class LocationInputComponent {
  private readonly searchUseCase = inject(SearchLocationUseCase);
  private readonly destroyRef = inject(DestroyRef);

  readonly control = new FormControl<string | GeoLocation>('');
  readonly results = signal<GeoLocation[]>([]);
  readonly searching = signal(false);
  readonly selected = signal<GeoLocation | null>(null);

  /** Emite la población seleccionada, o null si se limpia. */
  readonly locationChange = output<GeoLocation | null>();

  constructor() {
    this.control.valueChanges
      .pipe(
        filter((value): value is string => typeof value === 'string'),
        debounceTime(400),
        distinctUntilChanged(),
        switchMap((query) => {
          // Al editar el texto se invalida la selección previa.
          if (this.selected()) {
            this.selected.set(null);
            this.locationChange.emit(null);
          }
          const trimmed = query.trim();
          if (trimmed.length < 3) {
            this.results.set([]);
            return of<GeoLocation[]>([]);
          }
          this.searching.set(true);
          return this.searchUseCase.execute(trimmed).pipe(
            catchError(() => of<GeoLocation[]>([])),
            finalize(() => this.searching.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((results) => this.results.set(results));
  }

  readonly displayFn = (value: GeoLocation | string | null): string => {
    if (!value) return '';
    return typeof value === 'string' ? value : value.displayName;
  };

  onSelected(location: GeoLocation): void {
    this.selected.set(location);
    this.locationChange.emit(location);
  }

  clear(): void {
    this.control.setValue('');
    this.results.set([]);
    this.selected.set(null);
    this.locationChange.emit(null);
  }
}
