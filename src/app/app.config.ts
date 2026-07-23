import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { routes } from './app.routes';
import { errorHandlingInterceptor } from './infrastructure/interceptors/error-handling.interceptor';
import { REPOSITORY_PROVIDERS } from './infrastructure/providers/repository.providers';

Chart.register(...registerables);

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([errorHandlingInterceptor])),
    provideAnimations(),
    provideCharts(withDefaultRegisterables()),
    ...REPOSITORY_PROVIDERS,
  ],
};
