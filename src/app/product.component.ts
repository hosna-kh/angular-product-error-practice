import { Component } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { Product } from './product';
import { MockApiService } from './mock-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './product.component.html',
})
export class ProductComponent {
  products: Product[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(private http: HttpClient, public mockApi: MockApiService) {}

  getProducts(): void {
    if (this.isLoading) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<Product[]>('/api/products')
      .pipe(finalize(() => {
        this.isLoading = false;
      }))
      .subscribe({
        next: response => {
          this.products = response;
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = error.status === 0
            ? 'ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کن و دوباره تلاش کن.'
            : 'دریافت محصولات با خطا مواجه شد. لطفاً دوباره تلاش کن.';
        },
      });
  }
}