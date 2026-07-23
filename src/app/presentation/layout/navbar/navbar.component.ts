import { Component, output } from '@angular/core';
import { MatRippleModule } from '@angular/material/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem {
  label: string;
  path: string;
  /** Clase de icono de PrimeIcons (p. ej. "pi-th-large"). */
  icon: string;
  hint: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [MatRippleModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  /** Se emite al pulsar un enlace para que el layout cierre el menú en móvil. */
  readonly navigate = output<void>();

  readonly items: NavItem[] = [
    {
      label: 'Dashboard',
      path: '/dashboard',
      icon: 'pi-th-large',
      hint: 'Sensores y actuadores en vivo',
    },
    {
      label: 'Simulación',
      path: '/simulation',
      icon: 'pi-play-circle',
      hint: 'Ejecuta estrategias predefinidas',
    },
    {
      label: 'Comparación',
      path: '/comparison',
      icon: 'pi-chart-bar',
      hint: 'Compara KPIs entre escenarios',
    },
    {
      label: 'Estrategia personalizada',
      path: '/custom-strategy',
      icon: 'pi-sliders-h',
      hint: 'Diseña tu propia estrategia',
    },
  ];
}
