import { Component, EventEmitter, Output, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Actuator } from '../../../../domain/entities/actuator.entity';

@Component({
  selector: 'app-actuator-toggle',
  standalone: true,
  imports: [
    MatCardModule,
    MatSlideToggleModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './actuator-toggle.component.html',
  styleUrl: './actuator-toggle.component.scss',
})
export class ActuatorToggleComponent {
  readonly actuator = input.required<Actuator>();
  readonly disabled = input(false);
  readonly label = input<string>();

  @Output() toggle = new EventEmitter<boolean>();

  get resolvedLabel(): string {
    return this.label() ?? (this.actuator().kind === 'irrigation' ? 'Riego' : 'Ventilación');
  }

  get icon(): string {
    return this.actuator().kind === 'irrigation' ? 'water_drop' : 'air';
  }

  onToggleChange(active: boolean): void {
    this.toggle.emit(active);
  }
}
