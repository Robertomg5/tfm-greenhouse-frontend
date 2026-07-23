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
import { ThresholdParameters } from '../../../../../domain/value-objects/strategy-parameters.vo';

function onLessThanOff(control: AbstractControl): ValidationErrors | null {
  const on = control.get('moisture_on')?.value;
  const off = control.get('moisture_off')?.value;
  if (on == null || off == null) return null;
  return Number(on) < Number(off) ? null : { onMustBeLessThanOff: true };
}

@Component({
  selector: 'app-threshold-params-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  templateUrl: './threshold-params-form.component.html',
  styleUrl: './threshold-params-form.component.scss',
})
export class ThresholdParamsFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = this.fb.nonNullable.group(
    {
      moisture_on: [30, [Validators.required, Validators.min(0), Validators.max(100)]],
      moisture_off: [60, [Validators.required, Validators.min(0), Validators.max(100)]],
    },
    { validators: onLessThanOff },
  );

  readonly initialValues = input<ThresholdParameters | undefined>(undefined);

  @Output() valueChange = new EventEmitter<ThresholdParameters | null>();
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
      this.valueChange.emit(this.form.getRawValue() as ThresholdParameters);
    } else {
      this.valueChange.emit(null);
    }
  }
}
