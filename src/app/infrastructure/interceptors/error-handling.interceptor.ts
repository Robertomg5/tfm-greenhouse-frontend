import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export interface NormalizedHttpError {
  status: number;
  message: string;
  detail?: unknown;
  isNetworkError: boolean;
}

function extractMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'No se ha podido contactar con el Servidor. ¿Está corriendo en http://localhost:8000?';
  }
  const body = error.error;
  if (typeof body === 'string') return body;
  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>;
    if (typeof record['detail'] === 'string') {
      return record['detail'] as string;
    }
    if (Array.isArray(record['detail'])) {
      return (record['detail'] as Array<{ msg?: string; loc?: unknown }>)
        .map((entry) => entry?.msg ?? JSON.stringify(entry))
        .join(' · ');
    }
    if (typeof record['message'] === 'string') {
      return record['message'] as string;
    }
  }
  return error.message || `Error HTTP ${error.status}`;
}

export const errorHandlingInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const normalized: NormalizedHttpError = {
        status: error.status,
        message: extractMessage(error),
        detail: error.error,
        isNetworkError: error.status === 0,
      };
      return throwError(() => normalized);
    }),
  );
