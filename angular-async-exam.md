# جزوه آزمون عملی Angular — مدیریت خطا و وضعیت‌های Async

مناسب سطح Junior | Angular 20/21 | هفت سؤال از آسان به سخت

نمونه‌ها قطعه‌کد آموزشی هستند؛ فرض شده HttpClient و مدل‌ها در پروژه تعریف شده‌اند و HttpClient از طریق DI تزریق شده است. در نمونه‌های دارای متغیر معمولی، فرض بر Change Detection معمولی با Zone.js است؛ در پروژه zoneless (پیش‌فرض Angular 21) از Signal، AsyncPipe یا markForCheck برای اطلاع‌رسانی تغییرات async استفاده کنید.

## سؤال ۱ — مدیریت خطای subscribe (آسان)

### کد مشکل‌دار
```ts
load(): void {
  this.http.get<Product[]>('/api/products').subscribe(data => {
    this.products = data;
  });
}
```
**خواسته:** هنگام خطا پیام مناسب نمایش بده و هنگام درخواست جدید خطای قبلی را پاک کن.

### پاسخ
```ts
products: Product[] = [];
errorMessage = '';

load(): void {
  this.errorMessage = '';
  this.products = [];
  this.http.get<Product[]>('/api/products').subscribe({
    next: data => this.products = data,
    error: () => this.errorMessage = 'خطا در دریافت محصولات'
  });
}
```
```html
@if (errorMessage) {
  <p role="alert">{{ errorMessage }}</p>
}
```
**توضیح:** next برای دریافت داده و error برای خطاست. خطای خام سرور را به کاربر نمایش نده. این مثال داده قبلی را عمداً پاک می‌کند.

## سؤال ۲ — Loading گیر کرده (آسان)

### کد مشکل‌دار
```ts
load(): void {
  this.isLoading = true;
  this.http.get<Product[]>('/api/products').subscribe({
    next: data => this.products = data,
    error: () => this.errorMessage = 'خطا',
    complete: () => this.isLoading = false
  });
}
```
**خواسته:** Loading در موفقیت و خطا متوقف شود و دکمه هنگام درخواست غیرفعال باشد.

### پاسخ
```ts
import { finalize } from 'rxjs';
// داخل کلاس:
isLoading = false;
products: Product[] = [];
errorMessage = '';

load(): void {
  if (this.isLoading) return;
  this.isLoading = true;
  this.errorMessage = '';
  this.products = [];
  this.http.get<Product[]>('/api/products').pipe(
    finalize(() => this.isLoading = false)
  ).subscribe({
    next: data => this.products = data,
    error: () => this.errorMessage = 'خطا در دریافت محصولات'
  });
}
```
```html
<button (click)="load()" [disabled]="isLoading">دریافت</button>
@if (isLoading) { <p>در حال دریافت...</p> }
@if (errorMessage) { <p role="alert">{{ errorMessage }}</p> }
```
**توضیح:** complete پس از error اجرا نمی‌شود؛ finalize در پایان موفق، خطا و unsubscribe اجرا می‌شود. guard داخل متد نیز مانع درخواست همزمان می‌شود.

## سؤال ۳ — تفکیک Idle، Empty، Success و Error (آسان تا متوسط)

### کد مشکل‌دار
```html
@if (products.length === 0) {
  <p>محصولی یافت نشد</p>
}
```
**خواسته:** قبل از اولین درخواست پیام Empty نمایش داده نشود؛ خطا با لیست خالی اشتباه نشود؛ تلاش مجدد ممکن باشد.

### پاسخ
```ts
// نوع را خارج کلاس تعریف کنید.
type Status = 'idle' | 'loading' | 'success' | 'empty' | 'error';
// داخل کلاس:
status: Status = 'idle';
products: Product[] = [];

load(): void {
  if (this.status === 'loading') return;
  this.status = 'loading';
  this.products = [];
  this.http.get<Product[]>('/api/products').subscribe({
    next: data => {
      this.products = data;
      this.status = data.length ? 'success' : 'empty';
    },
    error: () => this.status = 'error'
  });
}
```
```html
<button (click)="load()" [disabled]="status === 'loading'">دریافت</button>
@switch (status) {
  @case ('idle') { <p>برای دریافت محصولات کلیک کنید.</p> }
  @case ('loading') { <p>در حال دریافت...</p> }
  @case ('error') {
    <p role="alert">خطا در دریافت محصولات</p>
    <button (click)="load()">تلاش مجدد</button>
  }
  @case ('empty') { <p>محصولی یافت نشد.</p> }
  @case ('success') {
    @for (product of products; track product.id) {
      <p>{{ product.name }}</p>
    }
  }
}
```
**توضیح:** Empty فقط پس از پاسخ موفق با آرایه خالی است. یک متغیر وضعیت از ترکیب‌های متناقض چند boolean جلوگیری می‌کند. این الگو برای درخواست معمولی HTTP با یک پاسخ است.

## سؤال ۴ — پیام مناسب برای خطاهای HTTP (متوسط)

### کد مشکل‌دار
```ts
error: err => alert(err.message)
```
**خواسته:** خطاهای شبکه، 400، 401، 403، 404 و 500 را تفکیک کن.

### پاسخ
```ts
import { HttpErrorResponse } from '@angular/common/http';
// داخل کلاس:
private getErrorMessage(err: HttpErrorResponse): string {
  switch (err.status) {
    case 0: return 'ارتباط با سرور برقرار نشد';
    case 400: return 'اطلاعات درخواست نامعتبر است';
    case 401: return 'لطفاً دوباره وارد شوید';
    case 403: return 'دسترسی لازم را ندارید';
    case 404: return 'منبع موردنظر یافت نشد';
    case 500: return 'خطای داخلی سرور';
    default: return 'خطای غیرمنتظره؛ دوباره تلاش کنید';
  }
}
// در subscribe:
// error: (err: HttpErrorResponse) => {
//   this.errorMessage = this.getErrorMessage(err);
// }
```
```html
@if (errorMessage) { <p role="alert">{{ errorMessage }}</p> }
```
**توضیح:** status صفر می‌تواند ناشی از شبکه، CORS یا سایر خطاهای سمت مرورگر باشد؛ الزاماً قطع اینترنت نیست. 401 با 403 متفاوت است. 404 نیز لزوماً معادل آرایه خالی نیست. Loading را مانند سؤال ۲ مدیریت کن.

## سؤال ۵ — catchError و مخفی شدن خطا (متوسط)

### کد مشکل‌دار
```ts
this.http.get<Product[]>('/api/products').pipe(
  catchError(() => of([]))
).subscribe(data => {
  this.products = data;
  this.status = data.length ? 'success' : 'empty';
});
```
**خواسته:** خطای سرور نباید به عنوان Empty نمایش داده شود.

### پاسخ
```ts
import { catchError, EMPTY } from 'rxjs';
// داخل کلاس، با همان Status سؤال ۳:
load(): void {
  if (this.status === 'loading') return;
  this.status = 'loading';
  this.products = [];
  this.http.get<Product[]>('/api/products').pipe(
    catchError(() => {
      this.status = 'error';
      return EMPTY;
    })
  ).subscribe(data => {
    this.products = data;
    this.status = data.length ? 'success' : 'empty';
  });
}
```
از HTML سؤال ۳ استفاده کن.

**توضیح:** catchError خطای جریان را دریافت می‌کند و باید Observable جایگزین برگرداند. `of([])` یک آرایه خالی منتشر می‌کند و next اجرا می‌شود؛ `EMPTY` بدون انتشار داده پایان می‌یابد. راه دیگر حذف catchError و مدیریت خطا در error خود subscribe است. اگر لازم است خطا به مصرف‌کننده منتقل شود از `throwError(() => err)` استفاده کن.

## سؤال ۶ — مدیریت Promise با async/await (متوسط تا سخت)

### کد مشکل‌دار
```ts
async load(): Promise<void> {
  this.isLoading = true;
  this.products = await firstValueFrom(
    this.http.get<Product[]>('/api/products')
  );
  this.isLoading = false;
}
```
**خواسته:** خطا و Loading و درخواست تکراری را مدیریت کن.

### پاسخ
```ts
import { firstValueFrom } from 'rxjs';
// داخل کلاس:
isLoading = false;
errorMessage = '';
products: Product[] = [];

async load(): Promise<void> {
  if (this.isLoading) return;
  this.isLoading = true;
  this.errorMessage = '';
  this.products = [];
  try {
    this.products = await firstValueFrom(
      this.http.get<Product[]>('/api/products')
    );
  } catch (err) {
    this.errorMessage = 'خطا در دریافت محصولات';
  } finally {
    this.isLoading = false;
  }
}
```
از HTML سؤال ۲ استفاده کن؛ برای Empty و Idle در صورت نیاز الگوی سؤال ۳ را اضافه کن.

**توضیح:** firstValueFrom اولین مقدار Observable را به Promise تبدیل می‌کند. await منتظر نتیجه می‌ماند؛ catch خطای Promise و finally پاک‌سازی وضعیت را انجام می‌دهد. try/catch اطراف subscribe معمولاً خطای HTTP ناهمزمان را نمی‌گیرد. تبدیل به Promise برای جست‌وجوی قابل لغو انتخاب مناسبی نیست.

## سؤال ۷ — جست‌وجوی همزمان و پاسخ قدیمی (سخت)

### کد مشکل‌دار
```ts
search(term: string): void {
  this.http.get<Product[]>('/api/products', {
    params: { q: term }
  }).subscribe(data => this.products = data);
}
```
**خواسته:** با تایپ سریع، نتیجه قدیمی جای نتیجه جدید را نگیرد؛ خطا جست‌وجوهای بعدی را متوقف نکند؛ Loading و Empty درست باشند.

### پاسخ
```ts
import { Subject, of, switchMap, timer, map, catchError,
         startWith, distinctUntilChanged } from 'rxjs';
// خارج کلاس:
type SearchState = {
  status: 'idle' | 'loading' | 'success' | 'empty' | 'error';
  products: Product[];
};
// داخل کلاس (http باید پیش از مقداردهی state$ در دسترس باشد؛
// مثلاً با private http = inject(HttpClient) در ابتدای کلاس):
private terms = new Subject<string>();
readonly state$ = this.terms.pipe(
  map(term => term.trim()),
  distinctUntilChanged(),
  switchMap(term => {
    if (!term) {
      return of<SearchState>({ status: 'idle', products: [] });
    }
    return timer(300).pipe(
      switchMap(() => this.http.get<Product[]>('/api/products', {
        params: { q: term }
      })),
      map((products): SearchState => ({
        status: products.length ? 'success' : 'empty', products
      })),
      catchError(() => of<SearchState>({ status: 'error', products: [] })),
      startWith<SearchState>({ status: 'loading', products: [] })
    );
  }),
  startWith<SearchState>({ status: 'idle', products: [] })
);
search(term: string): void {
  this.terms.next(term);
}
```
```html
<input #query (input)="search(query.value)" aria-label="جست‌وجوی محصول">
@if (state$ | async; as state) {
  @switch (state.status) {
    @case ('idle') { <p>عبارت جست‌وجو را وارد کنید.</p> }
    @case ('loading') { <p>در حال جست‌وجو...</p> }
    @case ('error') { <p role="alert">خطا؛ عبارت را تغییر دهید.</p> }
    @case ('empty') { <p>محصولی یافت نشد.</p> }
    @case ('success') {
      @for (product of state.products; track product.id) {
        <p>{{ product.name }}</p>
      }
    }
  }
}
```
**توضیح:** Subject ورودی‌های جست‌وجو را منتشر می‌کند. switchMap اشتراک درخواست قبلی را با ورود عبارت جدید لغو می‌کند؛ timer باعث تأخیر ۳۰۰ میلی‌ثانیه‌ای و کاهش درخواست‌ها می‌شود. catchError داخل switchMap است تا جریان اصلی بعد از خطا زنده بماند. AsyncPipe اشتراک را مدیریت و UI را به‌روز می‌کند. AsyncPipe را در imports کامپوننت standalone یا CommonModule را در NgModule وارد کن. distinctUntilChanged تکرار همان عبارت را حذف می‌کند؛ برای retry همان عبارت باید trigger جداگانه اضافه شود.

---

## مرور سریع قبل از آزمون

| مشکل | راه‌حل |
|---|---|
| خطای HTTP بدون پیام | subscribe({ next, error }) |
| Loading گیر کرده | finalize یا finally |
| خطا به شکل لیست خالی | وضعیت Error جدا از Empty |
| پیام Empty قبل از درخواست | وضعیت Idle |
| کلیک تکراری | disabled + guard |
| خطای Promise | try/catch/finally |
| پاسخ قدیمی جست‌وجو | switchMap |
| توقف جریان جست‌وجو بعد از خطا | catchError داخل switchMap |
| مدیریت اشتراک در HTML | AsyncPipe |

### نکته Angular 21 و zoneless
برای مثال‌های ۱ تا ۶ در محیط zoneless می‌توان متغیرها را Signal کرد (`isLoading = signal(false)`، تغییر با `isLoading.set(true)` و خواندن در HTML با `isLoading()`) یا پس از تغییرات callback از `ChangeDetectorRef.markForCheck()` استفاده کرد. مثال ۷ با AsyncPipe این اطلاع‌رسانی را انجام می‌دهد.

### چک‌لیست بررسی کد آزمون
- قبل از درخواست: پاک کردن خطای قبلی، تعیین Loading و جلوگیری از درخواست تکراری.
- موفقیت: نمایش داده یا Empty.
- شکست: پیام قابل فهم، خروج از Loading، امکان تلاش مجدد در صورت نیاز.
- پایان: بررسی finalize/finally و مدیریت اشتراک‌های طولانی‌مدت.
- در درخواست ثبت اطلاعات (POST)، retry خودکار بدون تضمین idempotency ممکن است ثبت تکراری ایجاد کند.

این قطعه‌کدها برای مرور و اصلاح کد طراحی شده‌اند و در یک پروژه واقعی اجرا یا کامپایل نشده‌اند.
