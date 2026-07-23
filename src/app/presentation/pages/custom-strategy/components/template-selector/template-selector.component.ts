import { Component, EventEmitter, Output, input } from '@angular/core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import {
  CUSTOM_TEMPLATE_METADATA,
  CustomTemplate,
} from '../../../../../domain/entities/strategy.entity';

@Component({
  selector: 'app-template-selector',
  standalone: true,
  imports: [MatButtonToggleModule, MatIconModule],
  templateUrl: './template-selector.component.html',
  styleUrl: './template-selector.component.scss',
})
export class TemplateSelectorComponent {
  readonly value = input<CustomTemplate | null>(null);
  readonly templates = Object.values(CUSTOM_TEMPLATE_METADATA);

  @Output() valueChange = new EventEmitter<CustomTemplate>();

  onChange(value: CustomTemplate): void {
    this.valueChange.emit(value);
  }
}
