# ۱۰ تمرین عملی بهینه‌سازی رندر لیست در Angular

سطح: Junior تا متوسط | Angular 20 و 21 | ترتیب: آسان به سخت

هدف: اصلاح کد مشکل‌دار، حفظ رفتار برنامه و توضیح علت بهبود. ابتدا سؤال را مستقل حل کنید، سپس پاسخ را بخوانید. قطعه‌کدها در کلاس کامپوننت یا Template قرار می‌گیرند؛ مدل مشترک زیر را در نظر بگیرید. نمونه‌ها در پروژه واقعی اجرا نشده‌اند.

```ts
interface Product {
    id: number;
    name: string;
    price: number;
}
```

## سؤال ۱ — دریافت مجدد اطلاعات API (آسان)

### کد مشکل‌دار
```ts
products: Product[] = [
    { id: 1, name: 'Laptop', price: 100 },
    { id: 2, name: 'Mobile', price: 200 }
];
refresh(): void {
    this.products = this.products.map(p => ({ ...p }));
}
```
```html
<button (click)="refresh()">Refresh</button>
@for (p of products; track p) {
    <div>{{ p.name }} — {{ p.price }}</div>
}
```
خواسته: هنگام Refresh با وجود Reference جدید، عناصر DOM حفظ شوند.

### پاسخ
```html
<button (click)="refresh()">Refresh</button>
@for (p of products; track p.id) {
    <div>{{ p.name }} — {{ p.price }}</div>
}
```
علت: `track p` هویت را بر اساس Reference تعیین می‌کند؛ شناسه یکتا و پایدار باعث حفظ عناصر می‌شود. Track مانع همه بررسی‌های Change Detection نیست.

تست: قبل و بعد از Refresh یک عنصر را در DevTools بررسی کنید؛ باید همان Node باقی بماند.

## سؤال ۲ — حذف آیتم و مشکل Index (آسان)

### کد مشکل‌دار
```ts
products: Product[] = [
    { id: 1, name: 'Laptop', price: 100 },
    { id: 2, name: 'Mobile', price: 200 }
];
remove(id: number): void {
    this.products = this.products.filter(p => p.id !== id);
}
```
```html
@for (p of products; track $index) {
    <div>
        {{ p.name }}
        <input type="text" placeholder="Note" />
        <button (click)="remove(p.id)">Remove</button>
    </div>
}
```
خواسته: یادداشت تایپ‌شده برای هر محصول پس از حذف محصول قبلی به محصول دیگری منتقل نشود.

### پاسخ
```html
@for (p of products; track p.id) {
    <div>
        {{ p.name }}
        <input type="text" placeholder="Note" />
        <button (click)="remove(p.id)">Remove</button>
    </div>
}
```
علت: Index پس از حذف تغییر می‌کند و DOM ممکن است برای محصول دیگری استفاده شود. شناسه پایدار این مشکل را برطرف می‌کند. `track $index` برای لیست ثابت قابل قبول است.

تست: در ورودی Mobile یادداشت بنویسید، Laptop را حذف کنید؛ یادداشت Mobile باید باقی بماند.

## سؤال ۳ — اصلاح ngFor قدیمی (آسان)

### کد مشکل‌دار
```html
<div *ngFor="let p of products">{{ p.name }}</div>
```
```ts
refresh(data: Product[]): void {
    this.products = data;
}
```
خواسته: بدون مهاجرت به @for، هویت آیتم‌ها بر اساس id تعیین شود.

### پاسخ
```ts
trackById(index: number, product: Product): number {
    return product.id;
}
```
```html
<div *ngFor="let p of products; trackBy: trackById">
    {{ p.name }}
</div>
```
علت: ngFor بدون trackBy از هویت آبجکت استفاده می‌کند. در کامپوننت standalone باید `NgFor` یا `CommonModule` وارد شود. در Angular 20 و 21 برای کد جدید @for ترجیح دارد.

تست: آرایه‌ای با آبجکت‌های جدید و همان شناسه‌ها ارسال کنید؛ Nodeهای موجود باید حفظ شوند.

## سؤال ۴ — محاسبات تکراری Template (آسان تا متوسط)

### کد مشکل‌دار
```ts
finalPrice(price: number): number {
    return price * 1.09;
}
```
```html
@for (p of products; track p.id) {
    <div>{{ p.name }} — {{ finalPrice(p.price) }}</div>
}
```
خواسته: محاسبه قیمت فقط در صورت تغییر ورودی همان binding تکرار شود.

### پاسخ
```ts
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'finalPrice', standalone: true, pure: true })
export class FinalPricePipe implements PipeTransform {
    transform(price: number): number {
        return price * 1.09;
    }
}
```
در imports کامپوننت standalone (یا imports ماژول مربوطه) `FinalPricePipe` را اضافه کنید.
```html
@for (p of products; track p.id) {
    <div>{{ p.name }} — {{ p.price | finalPrice }}</div>
}
```
علت: Pure Pipe نتیجه را برای ورودی بدون تغییر در همان binding مجدداً محاسبه نمی‌کند. برای محاسبات بسیار ساده، هزینه واقعی را اندازه‌گیری کنید؛ هر متد Template الزاماً مشکل جدی نیست.

تست: قیمت یک محصول را تغییر دهید؛ فقط نتیجه مربوط به آن نیاز به محاسبه مجدد دارد.

## سؤال ۵ — فیلتر و مرتب‌سازی در Getter (متوسط)

### کد مشکل‌دار
```ts
search = '';
products: Product[] = [];
get visibleProducts(): Product[] {
    return this.products
        .filter(p => p.name.toLowerCase().includes(this.search.toLowerCase()))
        .sort((a, b) => a.price - b.price);
}
```
```html
<input #q (input)="search = q.value" />
@for (p of visibleProducts; track p.id) {
    <div>{{ p.name }} — {{ p.price }}</div>
}
```
خواسته: بدون Signals، فیلتر و Sort فقط هنگام تغییر داده یا جستجو اجرا شوند.

### پاسخ
```ts
search = '';
products: Product[] = [];
visibleProducts: Product[] = [];

loadProducts(data: Product[]): void {
    this.products = data;
    this.rebuildVisibleProducts();
}
onSearch(value: string): void {
    this.search = value;
    this.rebuildVisibleProducts();
}
private rebuildVisibleProducts(): void {
    const query = this.search.toLowerCase();
    this.visibleProducts = this.products
        .filter(p => p.name.toLowerCase().includes(query))
        .sort((a, b) => a.price - b.price);
}
```
```html
<input #q (input)="onSearch(q.value)" />
@for (p of visibleProducts; track p.id) {
    <div>{{ p.name }} — {{ p.price }}</div>
} @empty {
    <p>No products found.</p>
}
```
علت: Getter ممکن است در هر بررسی اجرا شود. `filter` آرایه جدید می‌سازد، پس Sort در این مثال آرایه اصلی را تغییر نمی‌دهد. پس از هر تغییر داده، متد بازسازی باید فراخوانی شود.

تست: جستجو، دریافت مجدد داده و ترتیب قیمت‌ها را بررسی کنید.

## سؤال ۶ — کاهش بررسی کامپوننت‌های فرزند (متوسط)

### کد مشکل‌دار
```ts
@Component({
    selector: 'app-product-item',
    standalone: true,
    template: `{{ product.name }} — {{ product.price }}`,
    changeDetection: ChangeDetectionStrategy.Default
})
export class ProductItemComponent {
    @Input({ required: true }) product!: Product;
}
```
```html
<button (click)="counter = counter + 1">{{ counter }}</button>
@for (p of products; track p.id) {
    <app-product-item [product]="p" />
}
```
خواسته: کلیک روی شمارنده والد باعث بررسی غیرضروری فرزندان بدون تغییر نشود. فرض کنید Reference محصولات ثابت است.

### پاسخ
```ts
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-product-item',
    standalone: true,
    template: `{{ product.name }} — {{ product.price }}`,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductItemComponent {
    @Input({ required: true }) product!: Product;
}
```
HTML والد بدون تغییر می‌ماند. کامپوننت فرزند باید در imports والد standalone باشد.

علت: OnPush امکان رد کردن بررسی زیرشاخه‌های بدون تغییر را فراهم می‌کند؛ Event داخل فرزند، Input جدید، Signal و AsyncPipe همچنان می‌توانند بررسی را فعال کنند.

تست: با Angular DevTools Profiler، کلیک روی شمارنده والد را قبل و بعد مقایسه کنید.

## سؤال ۷ — Mutation و OnPush (متوسط)

### کد مشکل‌دار
فرزندان از OnPush استفاده می‌کنند و والد محصولات را با `[product]="p"` ارسال می‌کند.
```ts
increasePrice(id: number): void {
    const product = this.products.find(p => p.id === id);
    if (product) {
        product.price += 10;
    }
}
```
خواسته: قیمت محصول تغییر کند و Reference محصولات دیگر ثابت بماند.

### پاسخ
```ts
increasePrice(id: number): void {
    this.products = this.products.map(p =>
        p.id === id ? { ...p, price: p.price + 10 } : p
    );
}
```
علت: Mutation مستقیم Reference ورودی را عوض نمی‌کند. در پاسخ، آرایه جدید و فقط یک آبجکت جدید ساخته می‌شود. از کپی کردن تمام محصولات بدون ضرورت پرهیز کنید.

تست: Reference محصول تغییرکرده باید متفاوت و Reference سایر محصولات یکسان باشد. قیمت در UI به‌روز شود.

## سؤال ۸ — Signals و Computed (متوسط تا سخت)

### کد مشکل‌دار
```ts
products = signal<Product[]>([]);
search = signal('');
getFiltered(): Product[] {
    return this.products().filter(p =>
        p.name.toLowerCase().includes(this.search().toLowerCase())
    );
}
add(product: Product): void {
    this.products().push(product);
}
```
```html
<input #q (input)="search.set(q.value)" />
@for (p of getFiltered(); track p.id) {
    <div>{{ p.name }}</div>
}
```
خواسته: اضافه کردن محصول واکنشی باشد و فیلتر فقط با تغییر وابستگی‌ها محاسبه شود.

### پاسخ
```ts
import { signal, computed } from '@angular/core';

products = signal<Product[]>([]);
search = signal('');
filteredProducts = computed(() => {
    const query = this.search().toLowerCase();
    return this.products().filter(p =>
        p.name.toLowerCase().includes(query)
    );
});
add(product: Product): void {
    this.products.update(items => [...items, product]);
}
```
```html
<input #q (input)="search.set(q.value)" />
@for (p of filteredProducts(); track p.id) {
    <div>{{ p.name }}</div>
} @empty {
    <p>No products found.</p>
}
```
علت: push روی مقدار داخلی Signal اطلاع‌رسانی تغییر را تضمین نمی‌کند. computed نتیجه را تا تغییر وابستگی‌ها ذخیره می‌کند و هنگام خواندن دوباره محاسبه می‌کند.

تست: محصول منطبق با جستجو اضافه کنید؛ باید بلافاصله نمایش داده شود. محصول نامنطبق نباید نمایش داده شود.

## سؤال ۹ — Virtual Scroll ناقص (سخت)

### کد مشکل‌دار
```html
<cdk-virtual-scroll-viewport [itemSize]="30">
    @for (p of products; track p.id) {
        <div class="row">{{ p.name }}</div>
    }
</cdk-virtual-scroll-viewport>
```
```css
.row { height: 50px; padding: 8px; }
```
خواسته: از ۱۰ هزار محصول فقط محدوده قابل مشاهده و Buffer رندر شود و Scroll درست کار کند.

### پاسخ
نسخه سازگار CDK را نصب کنید: `npm install @angular/cdk@20` یا `npm install @angular/cdk@21` متناسب با نسخه Angular. `ScrollingModule` از `@angular/cdk/scrolling` را در imports کامپوننت standalone یا NgModule مربوطه اضافه کنید.
```ts
trackById(index: number, p: Product): number {
    return p.id;
}
```
```html
<cdk-virtual-scroll-viewport class="viewport" [itemSize]="50">
    <div class="row" *cdkVirtualFor="let p of products; trackBy: trackById">
        {{ p.name }}
    </div>
</cdk-virtual-scroll-viewport>
```
```css
.viewport { height: 400px; width: 100%; }
.row { height: 50px; box-sizing: border-box; padding: 8px; }
```
علت: @for به‌تنهایی مجازی‌سازی نمی‌کند. ارتفاع viewport لازم است و itemSize باید با ارتفاع واقعی ردیف ثابت برابر باشد. حدود ۸ ردیف کامل قابل مشاهده‌اند، به‌علاوه Buffer.

تست: تا انتهای لیست Scroll کنید و تعداد عناصر DOM را در DevTools بررسی کنید؛ نباید ۱۰ هزار ردیف هم‌زمان وجود داشته باشد.

## سؤال ۱۰ — اصلاح جامع لیست بزرگ (سخت)

### کد مشکل‌دار
```ts
products = signal<Product[]>([]);
search = signal('');
getRows(): Product[] {
    return this.products().sort((a,b) => a.price-b.price)
        .filter(p => p.name.toLowerCase().includes(this.search().toLowerCase()));
}
add(p: Product): void {
    this.products().push(p);
}
remove(id: number): void {
    this.products().splice(this.products().findIndex(p => p.id === id), 1);
}
raise(id: number): void {
    const p = this.products().find(p => p.id === id);
    if (p) p.price += 10;
}
finalPrice(p: Product): number { return p.price * 1.09; }
```
```html
<input #q (input)="search.set(q.value)" />
@for (p of getRows(); track $index) {
    <div>{{ p.name }} — {{ finalPrice(p) }}
        <button (click)="raise(p.id)">+10</button>
        <button (click)="remove(p.id)">Remove</button>
    </div>
}
```
خواسته: تمام مشکلات هویت، Mutation، Sort، محاسبات تکراری، بررسی فرزندان و تعداد زیاد DOM را اصلاح کنید. جستجو، اضافه، حذف و افزایش قیمت حفظ شوند.

### پاسخ کامل
فایل `product.model.ts` همان مدل ابتدای جزوه است. فایل `final-price.pipe.ts` همان Pipe سؤال ۴ است. CDK را مطابق سؤال ۹ نصب کنید.

`product-item.component.ts`:
```ts
import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { Product } from './product.model';
import { FinalPricePipe } from './final-price.pipe';

@Component({
    selector: 'app-product-item',
    standalone: true,
    imports: [FinalPricePipe],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <span>{{ product.name }} — {{ product.price | finalPrice }}</span>
        <button (click)="raise.emit(product.id)">+10</button>
        <button (click)="remove.emit(product.id)">Remove</button>
    `,
    styles: [':host { display: flex; align-items: center; gap: 8px; height: 50px; box-sizing: border-box; }']
})
export class ProductItemComponent {
    @Input({ required: true }) product!: Product;
    @Output() raise = new EventEmitter<number>();
    @Output() remove = new EventEmitter<number>();
}
```
`product-list.component.ts`:
```ts
import { Component, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { Product } from './product.model';
import { ProductItemComponent } from './product-item.component';

@Component({
    selector: 'app-product-list',
    standalone: true,
    imports: [ScrollingModule, ProductItemComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './product-list.component.html',
    styles: ['.viewport { height: 400px; width: 100%; }']
})
export class ProductListComponent {
    private nextId = 10001;
    products = signal<Product[]>(Array.from({ length: 10000 }, (_, i) => ({
        id: i + 1, name: `Product ${i + 1}`, price: 100
    })));
    search = signal('');
    rows = computed(() => {
        const query = this.search().toLowerCase();
        return this.products()
            .filter(p => p.name.toLowerCase().includes(query))
            .sort((a, b) => a.price - b.price);
    });
    trackById(index: number, p: Product): number { return p.id; }
    add(): void {
        const id = this.nextId++;
        this.products.update(items => [...items, { id, name: `Product ${id}`, price: 100 }]);
    }
    remove(id: number): void {
        this.products.update(items => items.filter(p => p.id !== id));
    }
    raise(id: number): void {
        this.products.update(items => items.map(p =>
            p.id === id ? { ...p, price: p.price + 10 } : p
        ));
    }
}
```
`product-list.component.html`:
```html
<input #q type="search" aria-label="Search products" (input)="search.set(q.value)" />
<button (click)="add()">Add product</button>
<p>Total: {{ rows().length }}</p>
@if (rows().length === 0) {
    <p>No products found.</p>
} @else {
    <cdk-virtual-scroll-viewport class="viewport" [itemSize]="50">
        <app-product-item
            *cdkVirtualFor="let p of rows(); trackBy: trackById"
            [product]="p"
            (raise)="raise($event)"
            (remove)="remove($event)" />
    </cdk-virtual-scroll-viewport>
}
```

### تحلیل پاسخ
- Sort اولیه آرایه اصلی را تغییر می‌داد؛ اکنون filter پیش از sort آرایه جدید می‌سازد.
- حذف با splice و findIndex در صورت نبود شناسه می‌توانست آخرین محصول را حذف کند؛ filter این مشکل را ندارد.
- Signal با update و Reference جدید به‌روزرسانی می‌شود.
- computed از اجرای تکراری فیلتر و Sort در بررسی‌های بدون تغییر جلوگیری می‌کند؛ با هر تغییر محصولات همچنان کل فیلتر و Sort ممکن است اجرا شود.
- Pure Pipe محاسبه قیمت را برای ورودی ثابت تکرار نمی‌کند.
- OnPush و حفظ Reference محصولات دیگر بررسی‌های غیرضروری را کاهش می‌دهند.
- CDK تعداد عناصر DOM را محدود می‌کند؛ بازیافت View در Virtual Scroll طبیعی است.
- شناسه پایدار هویت محصول را هنگام مرتب‌سازی حفظ می‌کند.

### تست دستی
جستجوی بدون نتیجه، اضافه کردن محصول، حذف شناسه ناموجود، افزایش قیمت و تغییر ترتیب، Scroll تا انتها و تعداد عناصر DOM را بررسی کنید. برای داده‌های بسیار حجیم، Server-side Pagination یا جستجوی سمت سرور را نیز در نظر بگیرید.

## مرور سریع قبل از آزمون

| مشکل | راه‌حل |
|---|---|
| Reference جدید از API | track id |
| تغییر Index در لیست پویا | شناسه یکتا و پایدار |
| ngFor قدیمی | trackBy |
| محاسبه تکراری | Pure Pipe یا محاسبه قبلی |
| فیلتر و Sort تکراری | computed یا محاسبه هنگام تغییر |
| بررسی فرزندان بدون تغییر | OnPush |
| Mutation ورودی یا Signal | Immutable update |
| DOM بسیار بزرگ | Virtual Scroll یا Pagination |
| حجم زیاد داده شبکه | Server-side Pagination |

نکته: Track، OnPush و Virtual Scroll سه مشکل متفاوت را حل می‌کنند. برای اثبات بهبود واقعی از Profiler و اندازه‌گیری استفاده کنید، نه صرفاً تعداد خطوط کد.
