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
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ScheduledParameters, TimeWindow } from '../../../../../domain/value-objects/strategy-parameters.vo';

const TIME_PATTERN = /^([0-1]\d|2[0-3]):[0-5]\d$/;

function startBeforeEnd(group: AbstractControl): ValidationErrors | null {
  const start = group.get('start')?.value as string;
  const end = group.get('end')?.value as string;
  if (!start || !end) return null;
  return start < end ? null : { startMustBeBeforeEnd: true };
}

@Component({
  selector: 'app-scheduled-params-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './scheduled-params-form.component.html',
  styleUrl: './scheduled-params-form.component.scss',
})
export class ScheduledParamsFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = this.fb.nonNullable.group({
    windows: this.fb.array<FormGroup>([this.buildWindow('07:00', '07:30')]),
  });

  readonly initialWindows = input<TimeWindow[] | undefined>(undefined);

  @Output() valueChange = new EventEmitter<ScheduledParameters | null>();
  @Output() validityChange = new EventEmitter<boolean>();

  get windows(): FormArray<FormGroup> {
    return this.form.controls.windows;
  }

  ngOnInit(): void {
    const init = this.initialWindows();
    if (init?.length) {
      this.windows.clear();
      for (const w of init) {
        this.windows.push(this.buildWindow(w.start, w.end));
      }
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

  addWindow(): void {
    if (this.windows.length >= 10) return;
    this.windows.push(this.buildWindow('19:00', '19:30'));
  }

  removeWindow(index: number): void {
    if (this.windows.length <= 1) return;
    this.windows.removeAt(index);
  }

  private buildWindow(start: string, end: string): FormGroup {
    return this.fb.group(
      {
        start: [
          start,
          [Validators.required, Validators.pattern(TIME_PATTERN)],
        ],
        end: [end, [Validators.required, Validators.pattern(TIME_PATTERN)]],
      },
      { validators: startBeforeEnd },
    );
  }

  private emit(): void {
    if (this.form.valid) {
      this.valueChange.emit({
        windows: this.windows.controls.map((c) => ({
          start: c.value.start as string,
          end: c.value.end as string,
        })),
      });
    } else {
      this.valueChange.emit(null);
    }
  }
}
