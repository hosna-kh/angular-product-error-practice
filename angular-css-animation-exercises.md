# ۱۰ تمرین عملی اصلاح کد — انیمیشن CSS در Angular

سطح Junior تا متوسط پیشرفته | Angular 20.2 به بعد و 21

هدف: تشخیص مشکل، اصلاح کد و توضیح دلیل راه‌حل. قطعه‌کدها آموزشی هستند و در پروژه واقعی کامپایل نشده‌اند. در نمونه‌ها فرض شده فیلدها و متدهای نشان‌داده‌شده در کامپوننت قرار دارند. برای پروژه‌های قدیمی‌تر از 20.2، قابلیت‌های `animate.enter` و `animate.leave` در دسترس نیستند.

## ۱. تغییر ناگهانی رنگ (آسان)

### سؤال — CSS مشکل‌دار
```css
.card { background-color: white; }
.card:hover { background-color: lightblue; }
```
خواسته: تغییر رنگ در هر دو جهت طی 300ms نرم باشد.

### پاسخ
```css
.card {
    background-color: white;
    transition: background-color 300ms ease;
}
.card:hover { background-color: lightblue; }
```
**توضیح:** transition در کلاس پایه قرار می‌گیرد تا هنگام ورود و خروج ماوس فعال باشد.

## ۲. تغییر وضعیت انتخاب فقط در یک جهت (آسان)

### سؤال
```html
<button [class.selected]="selected" (click)="selected = !selected">
    Product
</button>
```
```typescript
selected = false;
```
```css
button { transform: scale(1); background-color: white; }
button.selected {
    transform: scale(1.05);
    background-color: lightgreen;
    transition: all 300ms ease;
}
```
خواسته: انتخاب و لغو انتخاب نرم باشد و از transition: all استفاده نشود.

### پاسخ — CSS
```css
button {
    transform: scale(1);
    background-color: white;
    transition: transform 300ms ease, background-color 300ms ease;
}
button.selected {
    transform: scale(1.05);
    background-color: lightgreen;
}
```
**توضیح:** با حذف selected، transition نباید حذف شود. مشخص کردن ویژگی‌ها از تغییرات ناخواسته جلوگیری می‌کند. HTML و TS بدون تغییر هستند.

## ۳. حرکت پرهزینه با left (آسان)

### سؤال
```css
.item {
    position: relative;
    left: 0;
    transition: all 400ms ease;
}
.item:hover { left: 20px; }
```
خواسته: حرکت نرم با هزینه کمتر برای مرورگر.

### پاسخ
```css
.item {
    transform: translateX(0);
    transition: transform 400ms ease;
}
.item:hover { transform: translateX(20px); }
```
**توضیح:** transform معمولاً بدون محاسبه مجدد Layout قابل اجراست. این ویژگی فضای اشغال‌شده عنصر را تغییر نمی‌دهد.

## ۴. Keyframes تعریف شده ولی اجرا نمی‌شود (آسان تا متوسط)

### سؤال
```html
@if (visible) {
    <div class="notice">Saved successfully</div>
}
```
```typescript
visible = true;
```
```css
@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}
.notice { transition: opacity 300ms ease; }
```
خواسته: هنگام ایجاد عنصر، پیام به‌آرامی ظاهر شود.

### پاسخ — CSS
```css
@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}
.notice { animation: fadeIn 300ms ease-out; }
```
**توضیح:** تعریف keyframes به تنهایی کافی نیست. animation آن را اجرا می‌کند. transition معمولی در این مثال تغییر مقدار قابل مشاهده‌ای برای عنصر تازه ایجادشده ندارد.

## ۵. انیمیشن ورود لیست با animate.enter (متوسط)

### سؤال
```typescript
items = [{ id: 1, name: 'Item 1' }];
nextId = 2;
add(): void {
    const id = this.nextId++;
    this.items = [...this.items, { id, name: `Item ${id}` }];
}
```
```html
<button (click)="add()">Add</button>
@for (item of items; track item.id) {
    <div class="item">{{ item.name }}</div>
}
```
```css
.enter { animation: slideIn 300ms ease-out; }
@keyframes slideIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}
```
خواسته: آیتم جدید با حرکت و تغییر شفافیت وارد شود.

### پاسخ — HTML
```html
<button (click)="add()">Add</button>
@for (item of items; track item.id) {
    <div class="item" animate.enter="enter">{{ item.name }}</div>
}
```
CSS و TS بدون تغییر. **توضیح:** Angular کلاس enter را هنگام ورود عنصر اعمال و پس از پایان انیمیشن حذف می‌کند. شناسه یکتا باعث حفظ هویت عناصر قبلی می‌شود.

## ۶. حذف فوری عنصر از DOM (متوسط)

### سؤال
```typescript
items = [{ id: 1, name: 'Item 1' }, { id: 2, name: 'Item 2' }];
remove(id: number): void {
    this.items = this.items.filter(x => x.id !== id);
}
```
```html
@for (item of items; track item.id) {
    <div class="item">
        {{ item.name }}
        <button (click)="remove(item.id)">Remove</button>
    </div>
}
```
```css
.leave { animation: fadeOut 300ms ease-in forwards; }
@keyframes fadeOut {
    from { opacity: 1; }
    to { opacity: 0; }
}
```
خواسته: قبل از حذف نهایی DOM، انیمیشن خروج اجرا شود؛ بدون setTimeout.

### پاسخ — HTML
```html
@for (item of items; track item.id) {
    <div class="item" animate.leave="leave">
        {{ item.name }}
        <button (click)="remove(item.id)">Remove</button>
    </div>
}
```
CSS و TS بدون تغییر. **توضیح:** آرایه بلافاصله تغییر می‌کند، ولی Angular حذف DOM را تا پایان انیمیشن به تعویق می‌اندازد. CSS به تنهایی نمی‌تواند عنصر حذف‌شده را animate کند.

## ۷. حذف آیتم اشتباه از نظر انیمیشن (متوسط)

### سؤال
```typescript
items = [{ id: 10, name: 'A' }, { id: 20, name: 'B' }, { id: 30, name: 'C' }];
remove(id: number): void {
    this.items = this.items.filter(x => x.id !== id);
}
```
```html
@for (item of items; track $index) {
    <div animate.leave="leave">
        {{ item.name }}
        <button (click)="remove(item.id)">Remove</button>
    </div>
}
```
```css
.leave { animation: fadeOut 300ms ease-in forwards; }
@keyframes fadeOut { to { opacity: 0; } }
```
خواسته: هنگام حذف B، عنصر مربوط به B انیمیشن خروج داشته باشد، نه آخرین عنصر.

### پاسخ — HTML
```html
@for (item of items; track item.id) {
    <div animate.leave="leave">
        {{ item.name }}
        <button (click)="remove(item.id)">Remove</button>
    </div>
}
```
**توضیح:** با track $index، Angular ممکن است DOM مربوط به B را برای C بازاستفاده و آخرین DOM را حذف کند. track item.id هویت واقعی آیتم را حفظ می‌کند. TS و CSS بدون تغییر.

## ۸. Transition ورود بدون وضعیت اولیه (متوسط تا سخت)

### سؤال
```typescript
visible = false;
```
```html
<button (click)="visible = !visible">Toggle</button>
@if (visible) {
    <div class="panel" animate.enter="enter">Details</div>
}
```
```css
.panel { opacity: 1; transform: translateY(0); }
.enter { transition: opacity 300ms ease, transform 300ms ease; }
```
خواسته: پنل تازه ایجادشده با transition از شفافیت صفر و جابه‌جایی 15px وارد شود.

### پاسخ — CSS
```css
.panel { opacity: 1; transform: translateY(0); }
.enter {
    transition: opacity 300ms ease, transform 300ms ease;
    @starting-style {
        opacity: 0;
        transform: translateY(15px);
    }
}
```
**توضیح:** @starting-style وضعیت اولیه عنصر تازه واردشده را تعیین می‌کند؛ مقادیر عادی panel وضعیت نهایی هستند. برای مرورگرهای فاقد پشتیبانی از @starting-style می‌توان از keyframes استفاده کرد. HTML و TS بدون تغییر.

## ۹. دسترس‌پذیری و تداخل انیمیشن با وضعیت (سخت)

### سؤال
```typescript
completed = false;
```
```html
<button class="task" [class.completed]="completed"
        (click)="completed = !completed">Task</button>
```
```css
.task {
    animation: enter 500ms ease forwards;
    transition: transform 300ms ease, background-color 300ms ease;
    background-color: white;
}
.task.completed { transform: scale(.95); background-color: lightgreen; }
@keyframes enter {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}
```
خواسته: پس از ورود، transform وضعیت completed درست کار کند و تنظیم کاهش حرکت رعایت شود.

### پاسخ
```html
<button class="task" animate.enter="enter"
        [class.completed]="completed" [attr.aria-pressed]="completed"
        (click)="completed = !completed">Task</button>
```
```css
.task {
    transform: scale(1);
    background-color: white;
    transition: transform 300ms ease, background-color 300ms ease;
}
.task.completed { transform: scale(.95); background-color: lightgreen; }
.enter { animation: enter 300ms ease-out; }
@keyframes enter {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
    .task { transition: none; }
    .enter { animation: none; }
}
```
**توضیح:** forwards مقدار نهایی keyframes را حفظ می‌کند و می‌تواند transform عادی را تحت‌الشعاع قرار دهد. کلاس موقت enter پس از پایان حذف می‌شود. در زمان اجرای ورود هنوز امکان تداخل موقت transform وجود دارد؛ برای جداسازی کامل از wrapper مانند سؤال ۱۰ استفاده کن. aria-pressed وضعیت دکمه را به فناوری کمکی اعلام می‌کند.

## ۱۰. اصلاح کامپوننت کامل (سخت)

### سؤال — کد مشکل‌دار
```typescript
items = [{ id: 1, title: 'Learn Angular', done: false }];
nextId = 2;
add(): void {
    const id = this.nextId++;
    this.items = [...this.items, { id, title: `Task ${id}`, done: false }];
}
remove(id: number): void {
    this.items = this.items.filter(x => x.id !== id);
}
```
```html
<button (click)="add()">Add</button>
@for (item of items; track $index) {
    <div class="row" [class.done]="item.done">
        <span (click)="item.done = !item.done">{{ item.title }}</span>
        <button (click)="remove(item.id)">Remove</button>
    </div>
}
```
```css
.row { position: relative; top: 0; background-color: white; }
.row.done { top: 5px; background-color: lightgreen; transition: all 1s; }
```
خواسته: ورود و خروج نرم، تغییر وضعیت دوطرفه، حفظ هویت DOM، عملکرد مناسب، دسترسی با کیبورد، رعایت کاهش حرکت، بدون کتابخانه انیمیشن یا setTimeout.

### پاسخ — TypeScript
```typescript
interface Task {
    id: number;
    title: string;
    done: boolean;
}
// Inside the component class:
items: Task[] = [{ id: 1, title: 'Learn Angular', done: false }];
private nextId = 2;
add(): void {
    const id = this.nextId++;
    this.items = [...this.items, { id, title: `Task ${id}`, done: false }];
}
remove(id: number): void {
    this.items = this.items.filter(x => x.id !== id);
}
toggle(id: number): void {
    this.items = this.items.map(x => x.id === id ? { ...x, done: !x.done } : x);
}
```
### پاسخ — HTML
```html
<button (click)="add()">Add</button>
@for (item of items; track item.id) {
    <div class="wrapper" animate.enter="enter" animate.leave="leave">
        <div class="row" [class.done]="item.done">
            <button [attr.aria-pressed]="item.done" (click)="toggle(item.id)">
                {{ item.title }}
            </button>
            <button (click)="remove(item.id)" [attr.aria-label]="'Remove ' + item.title">
                Remove
            </button>
        </div>
    </div>
} @empty {
    <p>No tasks found.</p>
}
```
### پاسخ — CSS
```css
.row {
    display: flex;
    gap: 12px;
    padding: 12px;
    margin-block: 8px;
    border: 1px solid #ccc;
    background-color: white;
    color: #222;
    transform: scale(1);
    transition: transform 250ms ease, background-color 250ms ease;
}
.row.done { background-color: lightgreen; transform: scale(.98); }
.enter { animation: slideIn 300ms ease-out; }
.leave { animation: slideOut 250ms ease-in forwards; pointer-events: none; }
@keyframes slideIn {
    from { opacity: 0; transform: translateY(15px); }
    to { opacity: 1; transform: translateY(0); }
}
@keyframes slideOut {
    from { opacity: 1; transform: translateX(0); }
    to { opacity: 0; transform: translateX(20px); }
}
button:focus-visible { outline: 2px solid #2563eb; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) {
    .row { transition: none; }
    .enter, .leave { animation: none; }
}
```
**توضیح:** wrapper مسئول ورود و خروج است و row مسئول تغییر وضعیت؛ بنابراین transform دو انیمیشن روی یک عنصر رقابت نمی‌کند. track با شناسه یکتا، button برای کیبورد و aria-pressed برای وضعیت انتخاب استفاده شده‌اند. در محصول واقعی بهتر است مدیریت فوکوس بعد از حذف آیتم نیز متناسب با رفتار صفحه طراحی شود. این نمونه انیمیشن جابه‌جایی سایر ردیف‌ها پس از حذف را پیاده نمی‌کند.

---

## مرور سریع آزمون

| مشکل | راه‌حل |
|---|---|
| تغییر ناگهانی وضعیت | transition در کلاس پایه |
| انیمیشن اجرا نمی‌شود | animation + @keyframes |
| ورود عنصر جدید | animate.enter یا CSS animation |
| حذف فوری DOM | animate.leave |
| خروج آیتم اشتباه | track item.id |
| حرکت پرهزینه | transform به جای top/left در صورت مناسب بودن |
| تغییرات ناخواسته | پرهیز از transition: all |
| تداخل transform | wrapper جداگانه |
| transition ورود بدون مقدار اولیه | @starting-style |
| حساسیت به حرکت | prefers-reduced-motion |

**چک‌لیست تست دستی:** افزودن آیتم، حذف آیتم وسط لیست، انتخاب و لغو انتخاب، کلیک سریع، حذف آخرین آیتم، کار با Tab و Enter، فعال کردن کاهش حرکت در سیستم‌عامل.
