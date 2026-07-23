import { Component, EventEmitter, Output, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { StrategyMetadata } from '../../../../../domain/entities/strategy.entity';

@Component({
  selector: 'app-strategy-card',
  standalone: true,
  imports: [MatCardModule, MatIconModule],
  templateUrl: './strategy-card.component.html',
  styleUrl: './strategy-card.component.scss',
})
export class StrategyCardComponent {
  readonly strategy = input.required<StrategyMetadata>();
  readonly selected = input(false);

  @Output() select = new EventEmitter<void>();

  onClick(): void {
    this.select.emit();
  }
}
