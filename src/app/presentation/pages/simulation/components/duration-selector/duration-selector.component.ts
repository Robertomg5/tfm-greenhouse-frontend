import { Component, EventEmitter, Output, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSliderModule } from '@angular/material/slider';

@Component({
  selector: 'app-duration-selector',
  standalone: true,
  imports: [
    FormsModule,
    MatSliderModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
  ],
  templateUrl: './duration-selector.component.html',
  styleUrl: './duration-selector.component.scss',
})
export class DurationSelectorComponent {
  readonly value = input.required<number>();
  readonly min = input(1);
  readonly max = input(30);

  @Output() valueChange = new EventEmitter<number>();

  onChange(value: number | string): void {
    const num = Math.max(this.min(), Math.min(this.max(), Number(value) || this.min()));
    this.valueChange.emit(num);
  }
}
