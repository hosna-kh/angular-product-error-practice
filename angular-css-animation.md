# آموزش انیمیشن CSS در Angular — آمادگی آزمون عملی

سطح: Junior | Angular 20.2 به بعد و Angular 21

هدف: اصلاح کدهای دارای مشکل در انیمیشن ورود، خروج و تغییر وضعیت آیتم‌ها، بدون کتابخانه انیمیشن یا JavaScript برای اجرای حرکت.

## ۱. انواع انیمیشن

| نوع | کاربرد |
|---|---|
| Enter | اضافه شدن آیتم به DOM |
| Leave | حذف شدن آیتم از DOM |
| State Transition | تغییر رنگ، اندازه یا وضعیت آیتم موجود |

## ۲. Transition

برای تغییر نرم یک ویژگی CSS بین دو وضعیت استفاده می‌شود.

کد اولیه:

```css
.item { background-color: white; }
.item:hover { background-color: lightblue; }
```

کد اصلاح‌شده:

```css
.item {
    background-color: white;
    transition: background-color 300ms ease;
}
.item:hover { background-color: lightblue; }
```

ساختار:

```css
transition: property duration timing-function delay;
transition: opacity 300ms ease-in-out 100ms;
```

| پارامتر | توضیح |
|---|---|
| property | ویژگی موردنظر |
| duration | مدت حرکت |
| timing-function | نحوه تغییر سرعت |
| delay | تأخیر شروع |

| Timing function | رفتار |
|---|---|
| linear | سرعت ثابت |
| ease | شروع نرم و پایان آهسته |
| ease-in | شروع آهسته |
| ease-out | پایان آهسته |
| ease-in-out | شروع و پایان آهسته |

نکته: transition را در کلاس پایه قرار بده تا در هر دو جهت اجرا شود.

## ۳. Animation و Keyframes

Keyframes مراحل انیمیشن را تعریف می‌کند. ویژگی animation آن را اجرا می‌کند.

```css
@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}
.item { animation: fadeIn 300ms ease; }
```

نمونه حرکت همراه با ظاهر شدن:

```css
@keyframes slideIn {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
.item { animation: slideIn 300ms ease-out; }
```

نمونه بزرگ شدن:

```css
@keyframes scaleIn {
    from { opacity: 0; transform: scale(0.55); }
    to { opacity: 1; transform: scale(1); }
}
```

`animation-delay` تأخیر شروع را تعیین می‌کند. `animation-fill-mode: forwards` اثر آخرین فریم را پس از پایان حفظ می‌کند؛ `backwards` فریم آغازین را در زمان تأخیر اعمال می‌کند و `both` هر دو رفتار را دارد.

| ویژگی | Transition | Animation |
|---|---|---|
| نیاز به تغییر وضعیت | دارد | ندارد |
| نیاز به Keyframes | ندارد | برای انیمیشن تعریف‌شده دارد |
| تکرار خودکار | ندارد | دارد |
| چند مرحله | محدود | دارد |
| کاربرد رایج | تغییر وضعیت | ورود و خروج |

## ۴. تغییر وضعیت در Angular با Class Binding

TypeScript (داخل کلاس کامپوننت):

```typescript
tasks = [
    { id: 1, title: 'Learn Angular', completed: false },
    { id: 2, title: 'Learn CSS', completed: false }
];

toggleTask(task: { completed: boolean }): void {
    task.completed = !task.completed;
}
```

HTML:

```html
@for (task of tasks; track task.id) {
    <button type="button" class="task"
        [class.completed]="task.completed"
        [attr.aria-pressed]="task.completed"
        (click)="toggleTask(task)">
        {{ task.title }}
    </button>
}
```

CSS:

```css
.task {
    padding: 16px;
    background-color: white;
    color: #333;
    border: 1px solid #ddd;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 300ms ease,
                color 300ms ease,
                opacity 300ms ease,
                transform 300ms ease;
}
.task.completed {
    background-color: #d4edda;
    color: #155724;
    opacity: 0.7;
    transform: scale(0.98);
    text-decoration: line-through;
}
```

Angular فقط کلاس completed را تغییر می‌دهد؛ CSS حرکت را اجرا می‌کند.

## ۵. انیمیشن ورود و خروج در Angular

از Angular 20.2 به بعد، `animate.enter` و `animate.leave` برای اتصال انیمیشن CSS به چرخه عمر DOM قابل استفاده‌اند. نیازی به BrowserAnimationsModule برای این قابلیت‌ها نیست. در نسخه‌های قدیمی‌تر این syntax در دسترس نیست.

### نمونه کامل ورود، خروج و تغییر وضعیت

TypeScript:

```typescript
import { Component } from '@angular/core';

@Component({
    selector: 'app-items',
    standalone: true,
    templateUrl: './items.component.html',
    styleUrl: './items.component.css'
})
export class ItemsComponent {
    items = [
        { id: 1, name: 'Item 1', completed: false },
        { id: 2, name: 'Item 2', completed: false }
    ];
    private nextId = 3;

    addItem(): void {
        const id = this.nextId++;
        this.items = [...this.items, {
            id, name: `Item ${id}`, completed: false
        }];
    }

    removeItem(id: number): void {
        this.items = this.items.filter(item => item.id !== id);
    }

    toggleItem(id: number): void {
        this.items = this.items.map(item => item.id === id
            ? { ...item, completed: !item.completed }
            : item);
    }
}
```

HTML:

```html
<button type="button" (click)="addItem()">Add Item</button>

@for (item of items; track item.id) {
    <div class="item" animate.enter="enter-animation"
        animate.leave="leave-animation">
        <button type="button" class="item-content"
            [class.completed]="item.completed"
            [attr.aria-pressed]="item.completed"
            (click)="toggleItem(item.id)">
            {{ item.name }}
        </button>
        <button type="button" (click)="removeItem(item.id)">
            Remove
        </button>
    </div>
} @empty {
    <p>No items found.</p>
}
```

CSS:

```css
.item {
    display: flex;
    gap: 12px;
    padding: 12px;
    margin: 8px 0;
    border: 1px solid #ddd;
    border-radius: 6px;
}
.item-content {
    flex: 1;
    background-color: white;
    color: #333;
    transition: background-color 300ms ease,
                color 300ms ease,
                transform 300ms ease;
}
.item-content.completed {
    background-color: #d4edda;
    color: #155724;
    transform: scale(0.98);
    text-decoration: line-through;
}
.enter-animation {
    animation: slideIn 300ms ease-out;
}
.leave-animation {
    animation: slideOut 300ms ease-in forwards;
    pointer-events: none;
}
@keyframes slideIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}
@keyframes slideOut {
    from { opacity: 1; transform: translateX(0); }
    to { opacity: 0; transform: translateX(30px); }
}
@media (prefers-reduced-motion: reduce) {
    .item-content { transition: none; }
    .enter-animation, .leave-animation { animation: none; }
}
```

### چرا انیمیشن خروج معمولاً کار نمی‌کند؟

اگر آیتم از آرایه حذف شود و Angular بلافاصله عنصر DOM را حذف کند، CSS دیگر عنصری برای انیمیشن ندارد. با `animate.leave`، Angular کلاس خروج را اعمال می‌کند و تا پایان انیمیشن صبر می‌کند، سپس DOM را حذف می‌کند.

چرخه: removeItem → حذف از آرایه → اعمال کلاس خروج → اجرای CSS → حذف نهایی DOM.

در ورود نیز Angular کلاس enter را اعمال می‌کند و پس از پایان انیمیشن آن را برمی‌دارد. در نمونه کامل، transform تغییر وضعیت روی فرزند قرار گرفته تا با transform ورود و خروج والد تداخل نکند.

## ۶. Performance

| ویژگی | نکته |
|---|---|
| transform و opacity | معمولاً مناسب‌تر؛ اغلب بدون محاسبه مجدد Layout |
| background-color و box-shadow | ممکن است Paint ایجاد کنند |
| width، height، top، left | ممکن است Layout و Paint ایجاد کنند |

کد نامناسب:

```css
.item { position: relative; left: 0; transition: left 300ms ease; }
.item:hover { left: 20px; }
```

کد بهتر:

```css
.item { transition: transform 300ms ease; }
.item:hover { transform: translateX(20px); }
```

به جای `transition: all 300ms ease` ویژگی‌های موردنیاز را مشخص کن:

```css
transition: opacity 300ms ease, transform 300ms ease;
```

## ۷. اهمیت Track در لیست پویا

نامناسب برای لیست قابل حذف و جابه‌جایی:

```html
@for (item of items; track $index) {
    <div>{{ item.name }}</div>
}
```

بهتر:

```html
@for (item of items; track item.id) {
    <div>{{ item.name }}</div>
}
```

شناسه باید یکتا و پایدار باشد. Angular با آن هویت عنصر را حفظ می‌کند؛ بنابراین حذف یا ورود به آیتم درست مربوط می‌شود. track بر اساس index برای لیست ثابت می‌تواند مناسب باشد.

## ۸. Accessibility

```css
@media (prefers-reduced-motion: reduce) {
    .item { transition: none; }
    .enter-animation, .leave-animation { animation: none; }
}
```

از button به جای div قابل کلیک استفاده کن تا تعامل با کیبورد ممکن باشد. برای دکمه تغییر وضعیت، aria-pressed مناسب است. انیمیشن را کوتاه نگه دار (مثلاً ۲۰۰ تا ۴۰۰ میلی‌ثانیه).

---

# ۹. تمرین عملی شماره ۱ — همراه پاسخ تشریحی

سطح: آسان | زمان پیشنهادی: ۵ دقیقه

## صورت سؤال

کد زیر هنگام انتخاب محصول رنگ و اندازه را ناگهانی تغییر می‌دهد. آن را فقط با CSS اصلاح کن.

HTML:

```html
<div class="product"
    [class.selected]="isSelected"
    (click)="isSelected = !isSelected">
    Product 1
</div>
```

TypeScript (داخل کلاس):

```typescript
isSelected = false;
```

CSS دارای مشکل:

```css
.product {
    padding: 20px;
    background-color: white;
    border: 1px solid gray;
}
.product.selected {
    background-color: lightgreen;
    transform: scale(1.05);
}
```

### خواسته‌ها

- تغییر نرم رنگ و اندازه در ۳۰۰ میلی‌ثانیه.
- اجرا هنگام انتخاب و لغو انتخاب.
- بدون transition: all.
- بدون تغییر HTML و TypeScript.

## پاسخ

```css
.product {
    padding: 20px;
    background-color: white;
    border: 1px solid gray;
    transform: scale(1);
    cursor: pointer;
    transition:
        background-color 300ms ease,
        transform 300ms ease;
}
.product.selected {
    background-color: lightgreen;
    transform: scale(1.05);
}
```

HTML و TypeScript بدون تغییر باقی می‌مانند.

### توضیح خط به خط

| کد | توضیح |
|---|---|
| scale(1) | اندازه ظاهری اولیه ۱۰۰ درصد |
| background-color 300ms ease | تغییر نرم رنگ |
| transform 300ms ease | تغییر نرم اندازه |
| lightgreen | رنگ حالت انتخاب |
| scale(1.05) | بزرگ شدن ظاهری ۵ درصد |
| [class.selected] | افزودن یا حذف کلاس بر اساس متغیر |

### اشتباه رایج: transition فقط در کلاس selected

```css
.product {
    background-color: white;
    transform: scale(1);
}
.product.selected {
    background-color: lightgreen;
    transform: scale(1.05);
    transition: background-color 300ms ease, transform 300ms ease;
}
```

در این حالت هنگام انتخاب انیمیشن اجرا می‌شود، اما هنگام لغو انتخاب transition نیز حذف می‌شود و بازگشت ناگهانی است. راه‌حل: transition را در کلاس پایه قرار بده.

### امتیاز تکمیلی

```css
@media (prefers-reduced-motion: reduce) {
    .product { transition: none; }
}
```

در پروژه واقعی بهتر است HTML از button و aria-pressed استفاده کند؛ اما این تغییر جزو الزامات تمرین نبود.

---

## ۱۰. مرور سریع آزمون (Cheat Sheet)

| مشکل | راه‌حل |
|---|---|
| تغییر ناگهانی وضعیت | transition در کلاس پایه |
| Keyframes اجرا نمی‌شود | animation با نام درست و duration |
| ورود آیتم | animate.enter + CSS |
| خروج آیتم | animate.leave + CSS |
| حرکت با top/left | transform: translateX/Y |
| تغییر اندازه ظاهری | transform: scale |
| محو شدن | opacity |
| انیمیشن ناخواسته | حذف transition: all |
| انیمیشن آیتم اشتباه | track item.id |
| حساسیت به حرکت | prefers-reduced-motion |

### چک‌لیست قبل از تحویل

- [ ] ورود و خروج واقعاً اجرا می‌شوند.
- [ ] تغییر وضعیت در هر دو جهت نرم است.
- [ ] شناسه آیتم‌ها یکتا و پایدار است.
- [ ] ویژگی‌های transition مشخص‌اند.
- [ ] مدت انیمیشن مناسب است.
- [ ] تنظیم کاهش حرکت رعایت شده است.
- [ ] نسخه Angular از animate.enter/leave پشتیبانی می‌کند.

## ۱۱. مسیر تمرین‌های بعدی

۱. اصلاح تغییر وضعیت با Transition (حل‌شده در این جزوه).
۲. اصلاح Hover و Performance.
۳. انیمیشن ورود با Keyframes.
۴. انیمیشن خروج از لیست.
۵. تغییر وضعیت با Class Binding.
۶. اصلاح Track و DOM.
۷. ترکیب ورود، خروج، تغییر وضعیت، Performance و Accessibility.

یادداشت: مثال‌ها آموزشی‌اند و در یک پروژه Angular واقعی کامپایل یا اجرا نشده‌اند. دموهای تعاملی گفتگو در قالب مثال‌های کد Markdown ارائه شده‌اند، نه ویجت اجرایی.
