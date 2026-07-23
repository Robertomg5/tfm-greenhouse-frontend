import { Component, EventEmitter, Output, input } from '@angular/core';
import { ActuatorsState } from '../../../../../domain/entities/actuator.entity';
import { ActuatorToggleComponent } from '../../../../shared/components/actuator-toggle/actuator-toggle.component';

@Component({
  selector: 'app-actuator-control-panel',
  standalone: true,
  imports: [ActuatorToggleComponent],
  templateUrl: './actuator-control-panel.component.html',
  styleUrl: './actuator-control-panel.component.scss',
})
export class ActuatorControlPanelComponent {
  readonly state = input.required<ActuatorsState>();
  readonly busy = input(false);
  /** Solo en modo manual (sin estrategia) los toggles son editables. */
  readonly manualMode = input(true);

  @Output() irrigationChange = new EventEmitter<boolean>();
  @Output() ventilationChange = new EventEmitter<boolean>();
}
