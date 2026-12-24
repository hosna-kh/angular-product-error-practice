import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import 'zone.js';
import { ProductComponent } from './app/product.component';
import { mockProductsInterceptor } from './app/mock-products.interceptor';

bootstrapApplication(ProductComponent, {
  providers: [provideZoneChangeDetection(), provideHttpClient(withInterceptors([mockProductsInterceptor]))],
}).catch(console.error);