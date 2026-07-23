import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDrawerMode, MatSidenavModule } from '@angular/material/sidenav';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';

/** Ancho a partir del cual el menú pasa a modo overlay (móvil/tablet). */
const MOBILE_QUERY = '(max-width: 960px)';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, MatSidenavModule],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
})
export class MainLayoutComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly isMobile = signal(false);
  readonly opened = signal(true);

  readonly sidenavMode = computed<MatDrawerMode>(() =>
    this.isMobile() ? 'over' : 'side',
  );

  constructor() {
    this.breakpointObserver
      .observe(MOBILE_QUERY)
      .pipe(takeUntilDestroyed())
      .subscribe((result) => {
        this.isMobile.set(result.matches);
        // En escritorio el menú permanece abierto; en móvil se cierra.
        this.opened.set(!result.matches);
      });
  }

  toggleSidebar(): void {
    this.opened.update((value) => !value);
  }

  /** Cierra el menú tras navegar, solo cuando está en modo overlay. */
  onNavigate(): void {
    if (this.isMobile()) {
      this.opened.set(false);
    }
  }
}
