import {
  Component,
  DestroyRef,
  EventEmitter,
  OnInit,
  Output,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface VentilationFormValue {
  tempOn: number;
  tempOff: number;
}

function ventilationCoherence(group: AbstractControl): ValidationErrors | null {
  if (!group.get('override')?.value) return null;
  const on = Number(group.get('temp_on')?.value);
  const off = Number(group.get('temp_off')?.value);
  if (!Number.isFinite(on) || !Number.isFinite(off)) return null;
  return on > off ? null : { onMustBeGreaterThanOff: true };
}

@Component({
  selector: 'app-ventilation-params-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
  ],
  templateUrl: './ventilation-params-form.component.html',
  styleUrl: './ventilation-params-form.component.scss',
})
export class VentilationParamsFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = this.fb.nonNullable.group(
    {
      override: [false],
      temp_on: [28, [Validators.required, Validators.min(10), Validators.max(45)]],
      temp_off: [24, [Validators.required, Validators.min(10), Validators.max(45)]],
    },
    { validators: ventilationCoherence },
  );

  @Output() valueChange = new EventEmitter<VentilationFormValue | null>();
  @Output() validityChange = new EventEmitter<boolean>();

  ngOnInit(): void {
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
    if (!this.form.valid) {
      this.valueChange.emit(null);
      return;
    }
    const value = this.form.getRawValue();
    if (!value.override) {
      this.valueChange.emit(null);
      return;
    }
    this.valueChange.emit({ tempOn: Number(value.temp_on), tempOff: Number(value.temp_off) });
  }
}
