import { Routes } from '@angular/router';
import { MainLayoutComponent } from './presentation/layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./presentation/pages/dashboard/dashboard.page').then(
            (m) => m.DashboardPage,
          ),
        title: 'Dashboard en vivo',
      },
      {
        path: 'simulation',
        loadComponent: () =>
          import('./presentation/pages/simulation/simulation.page').then(
            (m) => m.SimulationPage,
          ),
        title: 'Ejecutar simulación',
      },
      {
        path: 'comparison',
        loadComponent: () =>
          import('./presentation/pages/comparison/comparison.page').then(
            (m) => m.ComparisonPage,
          ),
        title: 'Comparación de escenarios',
      },
      {
        path: 'custom-strategy',
        loadComponent: () =>
          import(
            './presentation/pages/custom-strategy/custom-strategy.page'
          ).then((m) => m.CustomStrategyPage),
        title: 'Estrategia personalizada',
      },
      { path: '**', redirectTo: 'dashboard' },
    ],
  },
];
