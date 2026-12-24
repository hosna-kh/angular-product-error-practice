# بهینه‌سازی رندر لیست بزرگ در Angular

جزوه آمادگی آزمون عملی Junior — موضوع ۵ از لیست ۱ — Angular 20 و 21

## ۱. Render و Re-render

Rendering یعنی ایجاد و نمایش عناصر صفحه. اگر ۱۰۰۰ محصول داشته باشیم و قیمت یکی تغییر کند، بهتر است عناصر موجود حفظ شوند و فقط binding تغییرکرده در DOM به‌روزرسانی شود. Angular به‌طور معمول نیز تغییرات binding را بررسی می‌کند؛ اما انتخاب هویت نامناسب برای آیتم‌ها می‌تواند باعث ایجاد مجدد DOM شود.

| مفهوم | کاربرد |
|---|---|
| track / trackBy | حفظ هویت آیتم‌ها |
| Change Detection / OnPush | کاهش بررسی‌های غیرضروری |
| Immutability | حفظ Reference آیتم‌های بدون تغییر |
| Pure Pipe / computed | کاهش محاسبات تکراری |
| Virtual Scroll | کاهش تعداد عناصر DOM |
| Pagination | تقسیم داده‌ها به صفحات |

## ۲. Track در @for

```typescript
interface Product {
    id: number;
    name: string;
    price: number;
}

products: Product[] = [
    { id: 1, name: 'Laptop', price: 1000 },
    { id: 2, name: 'Mobile', price: 500 },
    { id: 3, name: 'Monitor', price: 300 }
];
```

کد مشکل‌دار:

```html
@for (product of products; track product) {
    <div>{{ product.name }} {{ product.price }}</div>
}
```

با دریافت مجدد API ممکن است تمام آبجکت‌ها Reference جدید داشته باشند:

```typescript
this.products = [
    { id: 1, name: 'Laptop', price: 1000 },
    { id: 2, name: 'Mobile', price: 550 },
    { id: 3, name: 'Monitor', price: 300 }
];
```

در این حالت track بر اساس آبجکت ممکن است تمام viewها را مجدداً ایجاد کند. راه‌حل:

```html
@for (product of products; track product.id) {
    <div>{{ product.name }} {{ product.price }}</div>
}
```

Angular با شناسه پایدار می‌تواند عناصر موجود را حفظ کند. در این مثال تنها قیمت موبایل نیاز به تغییر در DOM دارد؛ البته بررسی bindingها همچنان ممکن است انجام شود.

## ۳. مشکل track $index

```html
@for (product of products; track $index) {
    <div>{{ product.name }}</div>
}
```

قبل از حذف Laptop: index صفر Laptop، یک Mobile، دو Monitor. پس از حذف Laptop: index صفر Mobile، یک Monitor. در نتیجه viewهای قبلی ممکن است برای محصولات دیگر استفاده شوند و view آخر حذف شود. این مسئله می‌تواند Focus، Checkbox، وضعیت داخلی کامپوننت و انیمیشن خروج را مختل کند.

```html
@for (product of products; track product.id) {
    <div>{{ product.name }}</div>
}
```

| روش | کاربرد |
|---|---|
| track $index | لیست ثابت که ترتیب و اعضای آن تغییر نمی‌کند |
| track product | هویت بر اساس Reference |
| track product.id | لیست پویا با شناسه یکتا و پایدار |

## ۴. TrackBy در *ngFor

کد مشکل‌دار:

```html
<div *ngFor="let product of products">{{ product.name }}</div>
```

اصلاح TypeScript:

```typescript
trackByProductId(index: number, product: Product): number {
    return product.id;
}
```

اصلاح HTML:

```html
<div *ngFor="let product of products; trackBy: trackByProductId">
    {{ product.name }}
</div>
```

در Angular 20 و 21 برای کد جدید @for ترجیح دارد. برای *ngFor باید NgFor یا CommonModule در دسترس باشد.

## ۵. Change Detection

```typescript
counter = 0;
increase(): void {
    this.counter++;
}
```

```html
<button (click)="increase()">Increase</button>
<p>{{ counter }}</p>
```

کلیک → تغییر داده → بررسی binding → به‌روزرسانی DOM در صورت تغییر.

| مفهوم | توضیح |
|---|---|
| Change Detection | بررسی تغییرات داده و binding |
| DOM Update | تغییر محتوای عناصر موجود |
| DOM Recreation | حذف و ایجاد مجدد عناصر |
| Browser Rendering | پردازش و نمایش تغییرات توسط مرورگر |

بررسی کامپوننت لزوماً به معنی تغییر DOM نیست. track و OnPush دو مسئله متفاوت را حل می‌کنند.

## ۶. Default و OnPush

```typescript
@Component({
    selector: 'app-product',
    templateUrl: './product.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductComponent {}
```

در Angular 20/21 می‌توان از ChangeDetectionStrategy.Default یا OnPush استفاده کرد. Default در چرخه‌های معمول بررسی می‌شود؛ OnPush اجازه می‌دهد Angular زیرمجموعه‌های بدون نیاز به بررسی را رد کند.

موارد مهم بررسی OnPush: دریافت Input جدید، Event در کامپوننت یا زیرمجموعه، انتشار AsyncPipe، تغییر Signal خوانده‌شده در Template، markForCheck و detectChanges (بررسی مستقیم). OnPush به معنی حذف کامل Change Detection نیست.

## ۷. Immutability و Reference

فرزند:

```typescript
@Component({
    selector: 'app-product',
    template: `<p>{{ product.name }}</p><p>{{ product.price }}</p>`,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductComponent {
    @Input({ required: true }) product!: Product;
}
```

والد:

```typescript
product: Product = { id: 1, name: 'Laptop', price: 1000 };
```

```html
<app-product [product]="product" />
<button (click)="updatePrice()">Update Price</button>
```

کد مشکل‌دار:

```typescript
updatePrice(): void {
    this.product.price = 1200;
}
```

Reference تغییر نمی‌کند؛ بنابراین فرزند OnPush ممکن است از طریق Input متوجه تغییر نشود.

```typescript
updatePrice(): void {
    this.product = { ...this.product, price: 1200 };
}
```

اکنون Reference جدید ایجاد می‌شود.

### تغییر آرایه

```typescript
// Add
this.products = [...this.products, newProduct];
// Remove
this.products = this.products.filter(product => product.id !== id);
// Update
this.products = this.products.map(product =>
    product.id === id ? { ...product, price: 2000 } : product
);
```

در Update فقط آبجکت تغییرکرده Reference جدید دارد. push و splice ذاتاً بد یا کند نیستند؛ مسئله سازگاری با تشخیص تغییر مبتنی بر Reference است. کپی آرایه نیز هزینه دارد.

## ۸. محاسبات غیرضروری در Template

```typescript
calculateFinalPrice(product: Product): number {
    return product.price * 1.09;
}
```

```html
@for (product of products; track product.id) {
    <div>{{ product.name }} {{ calculateFinalPrice(product) }}</div>
}
```

متد ممکن است در هر بررسی Template برای همه آیتم‌ها اجرا شود. برای ۱۰۰۰ آیتم و ۲۰ بررسی، در مدل ساده ۲۰٬۰۰۰ فراخوانی خواهیم داشت. این عدد Benchmark واقعی نیست.

### راه‌حل اول: آماده‌سازی ViewModel

```typescript
interface ProductViewModel extends Product {
    finalPrice: number;
}
products: ProductViewModel[] = [];
loadProducts(data: Product[]): void {
    this.products = data.map(product => ({
        ...product,
        finalPrice: product.price * 1.09
    }));
}
```

```html
@for (product of products; track product.id) {
    <div>{{ product.name }} {{ product.finalPrice }}</div>
}
```

هنگام تغییر قیمت باید finalPrice نیز به‌روزرسانی شود.

### راه‌حل دوم: Pure Pipe

```typescript
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'finalPrice', standalone: true, pure: true })
export class FinalPricePipe implements PipeTransform {
    transform(price: number): number {
        return price * 1.09;
    }
}
```

در کامپوننت standalone آن را در imports قرار بده؛ در NgModule نیز Pipe standalone را می‌توان import کرد.

```html
@for (product of products; track product.id) {
    <div>{{ product.name }} {{ product.price | finalPrice }}</div>
}
```

Pure Pipe (پیش‌فرض) با تغییر ورودی primitive یا Reference دوباره محاسبه می‌شود؛ cache آن مربوط به binding است، نه یک cache عمومی برای همه محصولات. Impure Pipe در بررسی‌های Template دوباره اجرا می‌شود و برای لیست بزرگ بدون ضرورت مناسب نیست.

## ۹. فیلتر و مرتب‌سازی

کد مشکل‌دار:

```typescript
searchText = '';
getFilteredProducts(): Product[] {
    return this.products.filter(product =>
        product.name.toLowerCase().includes(this.searchText.toLowerCase())
    );
}
```

```html
@for (product of getFilteredProducts(); track product.id) {
    <div>{{ product.name }}</div>
}
```

فیلتر و ایجاد آرایه در هر بررسی ممکن است تکرار شود. track این محاسبات را حذف نمی‌کند.

```typescript
products: Product[] = [];
filteredProducts: Product[] = [];
searchText = '';
loadProducts(products: Product[]): void {
    this.products = products;
    this.filterProducts();
}
onSearch(value: string): void {
    this.searchText = value;
    this.filterProducts();
}
private filterProducts(): void {
    const search = this.searchText.toLowerCase();
    this.filteredProducts = this.products.filter(product =>
        product.name.toLowerCase().includes(search)
    );
}
```

```html
<input #searchInput type="search" aria-label="Search products"
       (input)="onSearch(searchInput.value)" />
@for (product of filteredProducts; track product.id) {
    <div>{{ product.name }}</div>
} @empty {
    <p>No products found.</p>
}
```

در تغییرات دیگر داده نیز فیلتر را به‌روز کن. مرتب‌سازی نیز بهتر است هنگام تغییر داده یا معیار مرتب‌سازی انجام شود؛ برای حفظ آرایه اصلی از `[...products].sort(...)` استفاده کن.

## ۱۰. Signals و computed

```typescript
import { signal, computed } from '@angular/core';

counter = signal(0);
// Read: this.counter()
// Set: this.counter.set(10)
// Update: this.counter.update(value => value + 1)

price = signal(1000);
tax = signal(0.09);
finalPrice = computed(() => this.price() * (1 + this.tax()));
```

```html
<p>{{ counter() }}</p>
<p>{{ finalPrice() }}</p>
```

computed نتیجه را ذخیره می‌کند و پس از تغییر وابستگی، هنگام خواندن دوباره محاسبه می‌شود. فراخوانی computed در Template مانند متد معمولی نیست.

### فیلتر واکنشی

```typescript
products = signal<Product[]>([]);
searchText = signal('');
filteredProducts = computed(() => {
    const search = this.searchText().toLowerCase();
    return this.products().filter(product =>
        product.name.toLowerCase().includes(search)
    );
});
onSearch(value: string): void {
    this.searchText.set(value);
}
```

```html
<input #searchInput type="search" aria-label="Search products"
       (input)="onSearch(searchInput.value)" />
@for (product of filteredProducts(); track product.id) {
    <div>{{ product.name }}</div>
} @empty {
    <p>No products found.</p>
}
```

### تغییر آرایه Signal

اشتباه: `this.products().push(newProduct)`؛ Signal لزوماً از تغییر مطلع نمی‌شود.

```typescript
this.products.update(products => [...products, newProduct]);
this.products.update(products => products.filter(p => p.id !== id));
this.products.update(products => products.map(p =>
    p.id === id ? { ...p, price: 2000 } : p
));
```

## ۱۱. Virtual Scrolling

اگر ۱۰٬۰۰۰ آیتم داریم ولی تنها ۸ آیتم در صفحه دیده می‌شوند، لازم نیست همه در DOM باشند. Virtual Scroll فقط محدوده قابل مشاهده و Buffer اطراف آن را رندر می‌کند. تعداد واقعی عناصر به تنظیمات Buffer وابسته است.

نصب نسخه سازگار:

```bash
npm install @angular/cdk@21
# For Angular 20:
npm install @angular/cdk@20
```

```typescript
import { ScrollingModule } from '@angular/cdk/scrolling';
// Add ScrollingModule to imports of NgModule or standalone component.
```

```typescript
products: Product[] = Array.from({ length: 10000 }, (_, index) => ({
    id: index + 1,
    name: `Product ${index + 1}`,
    price: 100
}));
trackByProductId(index: number, product: Product): number {
    return product.id;
}
```

```html
<cdk-virtual-scroll-viewport class="viewport" [itemSize]="50">
    <div class="product" *cdkVirtualFor="let product of products; trackBy: trackByProductId">
        {{ product.name }}
    </div>
</cdk-virtual-scroll-viewport>
```

```css
.viewport {
    height: 400px;
    width: 100%;
    border: 1px solid #ddd;
}
.product {
    height: 50px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    padding: 0 16px;
    border-bottom: 1px solid #ddd;
}
```

۸ ردیف کامل در Viewport جا می‌شود. اشتباهات رایج: نبود ارتفاع Viewport، اختلاف itemSize و ارتفاع واقعی، استفاده از @for به‌جای cdkVirtualFor، نبود ScrollingModule، ارتفاع متغیر با استراتژی ثابت. Virtual Scroll به‌تنهایی حجم API را کاهش نمی‌دهد.

## ۱۲. Pagination

```typescript
products: Product[] = [];
pageSize = 20;
currentPage = 1;
pagedProducts: Product[] = [];
changePage(page: number): void {
    this.currentPage = page;
    const start = (page - 1) * this.pageSize;
    this.pagedProducts = this.products.slice(start, start + this.pageSize);
}
```

```html
@for (product of pagedProducts; track product.id) {
    <div>{{ product.name }}</div>
}
```

پس از بارگذاری اولیه changePage(1) را فراخوانی کن و در UI از شماره صفحه نامعتبر جلوگیری کن.

| ویژگی | Client Pagination | Server Pagination | Virtual Scroll |
|---|---|---|---|
| کاهش DOM | بله | بله | بله |
| کاهش حجم API | خیر | بله | به‌تنهایی خیر |
| نمایش پیوسته | خیر | خیر | بله |

برای داده بسیار زیاد Server-side Pagination معمولاً مناسب است.

## ۱۳. ابزارهای تشخیص Performance

Angular DevTools → Profiler: ضبط چرخه‌های Change Detection و بررسی هزینه کامپوننت‌ها. Chrome DevTools → Performance: بررسی JavaScript، Layout، Paint و Long Tasks. در Elements نیز تعداد عناصر و حفظ هویت DOM را بررسی کن.

برای عیب‌یابی موقت:

```typescript
ngDoCheck(): void {
    console.count(`Product ${this.product.id} checked`);
}
```

این hook شمارنده فراخوانی hook است، نه شمارنده ایجاد DOM یا معیار قطعی بررسی Template در OnPush. برای اندازه‌گیری دقیق‌تر از Profiler استفاده کن و log را در Production حذف کن.

## ۱۴. نمونه کامل لیست بهینه

### product.model.ts

```typescript
export interface Product {
    id: number;
    name: string;
    price: number;
}
```

### product-item.component.ts

```typescript
import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { Product } from './product.model';

@Component({
    selector: 'app-product-item',
    standalone: true,
    templateUrl: './product-item.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductItemComponent {
    @Input({ required: true }) product!: Product;
    @Output() remove = new EventEmitter<number>();
    @Output() increasePrice = new EventEmitter<number>();
}
```

### product-item.component.html

```html
<div class="product">
    <span>{{ product.name }}</span>
    <span>{{ product.price }}</span>
    <button (click)="increasePrice.emit(product.id)">Increase Price</button>
    <button (click)="remove.emit(product.id)">Remove</button>
</div>
```

### product-list.component.ts

```typescript
import { Component, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { Product } from './product.model';
import { ProductItemComponent } from './product-item.component';

@Component({
    selector: 'app-product-list',
    standalone: true,
    imports: [ProductItemComponent],
    templateUrl: './product-list.component.html',
    styleUrl: './product-list.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListComponent {
    private nextId = 1001;

    products = signal<Product[]>(
        Array.from({ length: 1000 }, (_, index) => ({
            id: index + 1,
            name: `Product ${index + 1}`,
            price: 100
        }))
    );
    searchText = signal('');
    filteredProducts = computed(() => {
        const search = this.searchText().trim().toLowerCase();
        return this.products().filter(product =>
            product.name.toLowerCase().includes(search)
        );
    });

    addProduct(): void {
        const id = this.nextId++;
        const product: Product = { id, name: `Product ${id}`, price: 100 };
        this.products.update(products => [...products, product]);
    }

    removeProduct(id: number): void {
        this.products.update(products => products.filter(product => product.id !== id));
    }

    increaseProductPrice(id: number): void {
        this.products.update(products => products.map(product =>
            product.id === id ? { ...product, price: product.price + 10 } : product
        ));
    }

    onSearch(value: string): void {
        this.searchText.set(value);
    }
}
```

### product-list.component.html

```html
<input #searchInput type="search" placeholder="Search products"
       aria-label="Search products" (input)="onSearch(searchInput.value)" />
<button (click)="addProduct()">Add Product</button>
<p>Total: {{ filteredProducts().length }}</p>
@for (product of filteredProducts(); track product.id) {
    <app-product-item
        [product]="product"
        (remove)="removeProduct($event)"
        (increasePrice)="increaseProductPrice($event)"
        animate.enter="enter-animation"
        animate.leave="leave-animation"
    />
} @empty {
    <p>No products found.</p>
}
```

### product-list.component.css

```css
app-product-item {
    display: block;
    margin: 8px 0;
}
.enter-animation {
    animation: fadeIn 300ms ease-out;
}
.leave-animation {
    animation: fadeOut 300ms ease-in forwards;
}
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}
@keyframes fadeOut {
    from { opacity: 1; transform: translateX(0); }
    to { opacity: 0; transform: translateX(20px); }
}
@media (prefers-reduced-motion: reduce) {
    .enter-animation, .leave-animation { animation: none; }
}
```

این مثال هویت آیتم‌ها را حفظ می‌کند، با OnPush بررسی فرزندان بدون تغییر را کاهش می‌دهد، نتیجه فیلتر را با computed ذخیره می‌کند و Reference محصولات بدون تغییر را نگه می‌دارد. با تغییر قیمت، computed فیلتر دوباره محاسبه می‌شود چون به آرایه محصولات وابسته است. همچنان همه محصولات فیلترشده رندر می‌شوند؛ برای تعداد بسیار زیاد Virtual Scroll یا Pagination را در نظر بگیر. انیمیشن هم‌زمان هزاران آیتم نیز ممکن است هزینه‌بر باشد. animate.enter و animate.leave به Angular 20.2 یا بالاتر نیاز دارند.

## ۱۵. Cheat Sheet و انتخاب راه‌حل

| مشکل | راه‌حل |
|---|---|
| track product با Reference جدید | track product.id |
| track $index در لیست پویا | شناسه یکتا و پایدار |
| *ngFor بدون trackBy | افزودن trackBy |
| بررسی غیرضروری فرزندان | OnPush |
| Mutation مستقیم Input | ایجاد آبجکت جدید |
| Mutation آرایه Signal | set یا update با Reference جدید |
| متد سنگین در HTML | ViewModel، Pure Pipe یا computed |
| فیلتر یا sort در Getter | محاسبه هنگام تغییر وابستگی |
| pure: false بدون ضرورت | Pure Pipe |
| هزاران عنصر DOM | Virtual Scrolling |
| حجم زیاد داده API | Server-side Pagination |
| detectChanges مکرر | بررسی علت اصلی و مکانیزم مناسب |
| انیمیشن سنگین | استفاده هدفمند از opacity و transform |

ترتیب تشخیص: آیا DOM دوباره ایجاد می‌شود؟ Track. آیا کامپوننت‌ها بی‌دلیل بررسی می‌شوند؟ OnPush و Immutability. آیا محاسبات تکرار می‌شوند؟ Pure Pipe یا computed. آیا تعداد DOM زیاد است؟ Virtual Scroll. آیا حجم شبکه زیاد است؟ Server Pagination. ممکن است چند مشکل هم‌زمان وجود داشته باشد.

---

## ۱۶. تمرین عملی شماره ۱ — همراه پاسخ تشریحی

سطح آسان — زمان پیشنهادی ۵ تا ۱۰ دقیقه.

### صورت مسئله

کامپوننت ۱۰۰۰ محصول نمایش می‌دهد. هنگام Refresh تمام آبجکت‌ها Reference جدید می‌گیرند و عناصر لیست مجدداً ایجاد می‌شوند. محاسبه قیمت نیز در بررسی‌های Template تکرار می‌شود.

### TypeScript مشکل‌دار

```typescript
export class ProductListComponent {
    products = Array.from({ length: 1000 }, (_, index) => ({
        id: index + 1,
        name: `Product ${index + 1}`,
        price: 100
    }));

    refreshProducts(): void {
        this.products = this.products.map(product => ({ ...product }));
    }

    calculateFinalPrice(price: number): number {
        return price * 1.09;
    }
}
```

### HTML مشکل‌دار

```html
<button (click)="refreshProducts()">Refresh</button>
@for (product of products; track product) {
    <div>
        <span>{{ product.name }}</span>
        <span>{{ calculateFinalPrice(product.price) }}</span>
    </div>
}
```

### خواسته‌ها

- جلوگیری از حذف و ایجاد مجدد غیرضروری DOM هنگام Refresh.
- تشخیص هویت محصولات بر اساس شناسه.
- جلوگیری از تکرار محاسبه قیمت در هر بررسی Template.
- حفظ تعداد محصولات و رفتار فعلی.
- بدون نیاز به Virtual Scroll یا Signals.

### پاسخ تشریحی

مرحله اول: `track product` را به `track product.id` تبدیل می‌کنیم. اکنون تغییر Reference باعث تغییر هویت محصول نمی‌شود.

مرحله دوم: محاسبه قیمت را به Pure Pipe منتقل می‌کنیم.

#### final-price.pipe.ts

```typescript
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'finalPrice',
    standalone: true,
    pure: true
})
export class FinalPricePipe implements PipeTransform {
    transform(price: number): number {
        return price * 1.09;
    }
}
```

مرحله سوم: Pipe را import و متد غیرضروری را حذف می‌کنیم.

#### product-list.component.ts

```typescript
import { Component } from '@angular/core';
import { FinalPricePipe } from './final-price.pipe';

@Component({
    selector: 'app-product-list',
    standalone: true,
    imports: [FinalPricePipe],
    templateUrl: './product-list.component.html'
})
export class ProductListComponent {
    products = Array.from({ length: 1000 }, (_, index) => ({
        id: index + 1,
        name: `Product ${index + 1}`,
        price: 100
    }));

    refreshProducts(): void {
        this.products = this.products.map(product => ({ ...product }));
    }
}
```

مرحله چهارم: Template نهایی.

#### product-list.component.html

```html
<button (click)="refreshProducts()">Refresh</button>
@for (product of products; track product.id) {
    <div>
        <span>{{ product.name }}</span>
        <span>{{ product.price | finalPrice }}</span>
    </div>
}
```

### چرا پاسخ صحیح است؟

شناسه‌ها ثابت‌اند، پس viewهای موجود قابل استفاده مجدد هستند. قیمت ورودی Pipe یک number است؛ تا زمانی که مقدار آن در همان binding تغییر نکند، Pure Pipe محاسبه را تکرار نمی‌کند. Refresh همچنان آرایه و آبجکت‌های جدید می‌سازد و تعداد محصولات ثابت می‌ماند. نیازی به OnPush نیست، زیرا مشکلات مشخص سؤال با Track و Pure Pipe حل می‌شوند.

### چک‌لیست تست دستی

- [ ] ابتدا ۱۰۰۰ محصول نمایش داده شود.
- [ ] Refresh تعداد و ترتیب محصولات را تغییر ندهد.
- [ ] عناصر DOM با شناسه ثابت حفظ شوند.
- [ ] Pure Pipe برای قیمت ثابت مجدداً اجرا نشود.
- [ ] در صورت تغییر قیمت، خروجی Pipe به‌روز شود.

## ۱۷. مسیر تمرین‌های بعدی

| شماره | موضوع | سختی |
|---|---|---|
| ۱ | Track هنگام Refresh API | آسان |
| ۲ | Track $index هنگام حذف | آسان |
| ۳ | TrackBy در *ngFor | آسان |
| ۴ | محاسبات Template | آسان تا متوسط |
| ۵ | فیلتر و مرتب‌سازی | متوسط |
| ۶ | OnPush فرزند | متوسط |
| ۷ | Mutation و Reference | متوسط |
| ۸ | Signals و Computed | متوسط تا سخت |
| ۹ | Virtual Scrolling | سخت |
| ۱۰ | کامپوننت جامع | سخت |

**نکته طلایی آزمون:** Track هویت عناصر را مدیریت می‌کند؛ OnPush بررسی غیرضروری را کاهش می‌دهد؛ Virtual Scroll تعداد عناصر رندرشده را محدود می‌کند.

این جزوه نسخه متنی آموزش است؛ دموهای تعاملی با توضیح و نمونه کد جایگزین شده‌اند. مثال‌ها آموزشی‌اند و در پروژه واقعی Angular کامپایل یا Benchmark نشده‌اند.
