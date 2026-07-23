import {
  Component,
  DestroyRef,
  EventEmitter,
  OnInit,
  Output,
  inject,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PredictiveParameters } from '../../../../../domain/value-objects/strategy-parameters.vo';

const TIME_PATTERN = /^([0-1]\d|2[0-3]):[0-5]\d$/;

function predictiveValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('window_start')?.value as string;
  const end = group.get('window_end')?.value as string;
  const preventive = Number(group.get('preventive_limit')?.value);
  const safety = Number(group.get('safety_limit')?.value);
  const off = Number(group.get('moisture_off')?.value);
  const errors: ValidationErrors = {};

  if (start && end && start >= end) errors['windowOrder'] = true;
  if (Number.isFinite(safety) && Number.isFinite(preventive) && safety >= preventive) {
    errors['safetyLessThanPreventive'] = true;
  }
  if (Number.isFinite(preventive) && Number.isFinite(off) && preventive >= off) {
    errors['preventiveLessThanOff'] = true;
  }
  return Object.keys(errors).length ? errors : null;
}

@Component({
  selector: 'app-predictive-params-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  templateUrl: './predictive-params-form.component.html',
  styleUrl: './predictive-params-form.component.scss',
})
export class PredictiveParamsFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = this.fb.nonNullable.group(
    {
      window_start: ['09:00', [Validators.required, Validators.pattern(TIME_PATTERN)]],
      window_end: ['11:00', [Validators.required, Validators.pattern(TIME_PATTERN)]],
      preventive_limit: [45, [Validators.required, Validators.min(0), Validators.max(100)]],
      safety_limit: [25, [Validators.required, Validators.min(0), Validators.max(100)]],
      moisture_off: [70, [Validators.required, Validators.min(0), Validators.max(100)]],
    },
    { validators: predictiveValidator },
  );

  readonly initialValues = input<PredictiveParameters | undefined>(undefined);

  @Output() valueChange = new EventEmitter<PredictiveParameters | null>();
  @Output() validityChange = new EventEmitter<boolean>();

  ngOnInit(): void {
    const init = this.initialValues();
    if (init) {
      this.form.patchValue(init);
    }
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.emit());
    this.form.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.validityChange.emit(this.form.valid));
    this.emit();
    this.validityChange.emit(this.form.valid);
  }

  private emit(): void {
    if (this.form.valid) {
      this.valueChange.emit(this.form.getRawValue() as PredictiveParameters);
    } else {
      this.valueChange.emit(null);
    }
  }
}
