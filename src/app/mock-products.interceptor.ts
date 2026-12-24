import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { mergeMap, of, throwError, timer } from 'rxjs';
import { MockApiService } from './mock-api.service';
import { Product } from './product';

// زیرساخت تمرین است؛ برای حل تمرین نیازی به تغییر این فایل نیست.
export const mockProductsInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.method !== 'GET' || request.url !== '/api/products') return next(request);
  const scenario = inject(MockApiService).scenario;
  return timer(1000).pipe(mergeMap(() => {
    if (scenario !== 'success') {
      return throwError(() => new HttpErrorResponse({
        url: request.url,
        status: scenario === 'server-error' ? 500 : 0,
        statusText: scenario === 'server-error' ? 'Internal Server Error' : 'Unknown Error',
        error: { message: 'Simulated API failure' },
      }));
    }
    const body: Product[] = [
      { id: 1, name: 'لپ‌تاپ' },
      { id: 2, name: 'کیبورد' },
      { id: 3, name: 'ماوس' },
    ];
    return of(new HttpResponse<Product[]>({ status: 200, body }));
  }));
};