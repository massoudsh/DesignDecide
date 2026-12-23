# طرح‌یار (DesignDecide)

کوپایلوت هوشمند طراحی داخلی، قیمت‌گذاری و تأمین برای فضاهای ایرانی.
AI Interior Design & Procurement Copilot for Iranian Spaces.

## مسئله

بازار ایران کوپایلوت طراحی داخلی‌ای ندارد که فضا، کاربری، سلیقه، بودجه و داده‌ی
واقعی تأمین‌کنندگان را کنار هم بفهمد و چند سناریوی قابل اجرا، قابل قیمت‌گذاری
و قابل تأمین بسازد. طرح‌یار طراحی داخلی را از الهام پراکنده به **تصمیم قابل خرید**
تبدیل می‌کند.

## معماری فاز ۱

اپ تک‌جداره (Next.js App Router) به‌جای سرویس‌های جدا، برای سرعت توسعه‌ی MVP:

```
apps/web/
  src/app/            صفحات + Route Handlers (API)
  src/lib/ai/          لایه هوش مصنوعی (تحلیل تصویر، تولید سناریو)
  src/lib/catalog/     کاتالوگ کالا (فاز ۱: seed ثابت)
  src/lib/types.ts     قرارداد نوع‌های دامنه
  prisma/schema.prisma مدل داده (Space, Preference, Scenario, Product, ...)
```

جزئیات کامل معماری و مدل داده در ویکی پروژه (`.noqte/wiki/`) نگهداری می‌شود.

## گردش‌کار طراحی

1. کاربر در صفحهٔ اصلی عکس، سبک، بودجه، ابعاد و وسایل حفظ‌شدنی را وارد می‌کند.
2. `POST /api/designs` فضا، سه سناریو و نقشهٔ شماتیک را در دیتابیس ذخیره می‌کند.
3. صفحهٔ `/design/[id]` مسیرها، هزینه، نقشه، اقلام، تأیید، تغییر با دستور، استعلام و لینک اشتراک را نشان می‌دهد.
4. لینک `/s/[token]` همان نمای فقط‌خواندنی برای خانواده و طراح است.
5. `/samples` و `/samples/[slug]` ده نمونهٔ آماده از همین خروجی را برای معماران، سازندگان و خانواده‌ها نشان می‌دهد و دکمهٔ «ساخت طراحی مشابه» فرم صفحهٔ اصلی را پیش‌پر می‌کند.

قابلیت‌های کلیدی:

- **تحلیل عکس** — `analyzeSpacePhoto` با مدل بینایی کار می‌کند و در نبود کلید یا خطای شبکه، تحلیل قاعده‌محور با `source: "heuristic"` برمی‌گرداند تا مسیر متوقف نشود.
- **شخصی‌سازی واقعی** — سبک و تیر بودجه انتخاب کالا را تغییر می‌دهند و وسایل حفظ‌شدنی بدون قیمت در سناریو می‌مانند.
- **نقشهٔ شماتیک** — `buildPlanDrawing` ابعاد اتاق و ردپای کالاها را مقیاس می‌کند و `evaluateLayoutFit` تناسب را می‌سنجد. این نقشه جایگزین رندر فوتورئال نیست.
- **تغییر با دستور** — `applyInstruction` دستور فارسی (حذف، تعداد، ارزان‌تر/لوکس‌تر) را به تغییر اقلام تبدیل می‌کند و هر تغییر نسخهٔ قبلی را ذخیره می‌کند.
- **اشتراک و تأیید** — هر آیتم قابل تأیید است و لینک اشتراک فقط‌خواندنی است.
- **استعلام تأمین‌کننده** — درخواست استعلام در `SupplierQuote` ثبت می‌شود؛ ارسال واقعی به تأمین‌کننده در فاز بعدی است.

## قابلیت‌های تصمیم‌سازی

- **سه مسیر بودجه** — اقتصادی، استاندارد و پریمیوم با آیتم‌های کامل در پنج دسته.
- **تفکیک هزینه** — کالا، حمل، نصب و ذخیرهٔ احتیاطی جدا از هم.
- **سنجش بودجه** — نمایش باقی‌مانده یا اضافه‌بودجه نسبت به سقف واردشده.
- **جایگزین هم‌دسته** — پیشنهاد گزینه‌های همان دسته با اختلاف قیمت.
- **مقایسهٔ سه مسیر** — جدول قیمت هر دسته و تیر پیشنهادی.
- **فهرست خرید** — گروه‌بندی بر اساس تأمین‌کننده، خروجی CSV و چاپ.

منطق این قابلیت‌ها در `apps/web/src/lib/pricing.ts` و
`apps/web/src/lib/catalog/alternatives.ts` است و با تست واحد پوشش داده شده.

## سیستم طراحی و تجربهٔ ایرانی

ظاهر اپ برای بازار ایران بازطراحی شده است: پالت برگرفته از معماری ایرانی (کاشی، خشت،
زعفران، گچ و شب‌قیر) در `apps/web/tailwind.config.ts` و `apps/web/src/app/globals.css`،
فونت **وزیرمتن** به‌صورت لوکال در `apps/web/public/fonts` (بدون CDN خارجی)، ارقام و
مبالغ فارسی با `apps/web/src/lib/format.ts` (`faNumber`، `faTomanWithUnit`،
`faMillionToman`)، ارقام جدولی و بدون letter-spacing روی متن فارسی.

- `/` — صفحهٔ اصلی با قهرمان، سه گروه مخاطب، ده نمونهٔ تصمیم، مسیر پنج‌قدمی و فرم ساخت طراحی
- `/samples` — گالری ده نمونهٔ خروجی تصمیم با فیلتر `?audience=architect|builder|consumer`
- `/samples/[slug]` — برگهٔ کامل تصمیم: بریف، نقشهٔ شماتیک، مقایسهٔ سه تیر، تفکیک هزینه،
  اقلام و جایگزین، نتیجهٔ تغییر با یک جمله، فهرست تأمین و پیوند به نمونه‌های مرتبط
- `/design/[spaceId]` و `/s/[token]` — میز کار و نمای اشتراکی با همان سیستم طراحی

ده نمونه در `apps/web/src/lib/samples.ts` تعریف شده‌اند و **از موتور واقعی** ساخته
می‌شوند (`generateScenario`، `compareScenarios`، `evaluateLayoutFit`، `buildPlanDrawing`،
`calculateCostBreakdown`، `evaluateBudgetFit`، `findAlternatives`، `applyInstruction` و
`buildProcurementList`)؛ اعداد ساختگی جدا از محصول نیستند و تست `samples.test.ts` پوشش
سه تیر، سه وضعیت چیدمان، سه دلیل پیشنهاد و پیوندهای معتبر را تضمین می‌کند. کاتالوگ و نام
تأمین‌کنندگان نمونه است.

## نقشه راه

جزئیات کامل فازها در [ROADMAP.md](./ROADMAP.md).

## توسعه

```bash
npm install
cp apps/web/.env.example apps/web/.env
npm run dev
```

> نصب پکیج‌ها و اجرای دیتابیس واقعی به دلیل حجم بالا در محیط توسعه‌ی سبک
> توصیه نمی‌شود — برای تست کامل روی سرور استقرار انجام شود.

## استقرار production

پیش‌نیاز: Node.js 20+ و PostgreSQL 14+.

```bash
npm ci
npm run prisma:generate -w apps/web
npm run prisma:deploy -w apps/web
npm run build -w apps/web
npm run start -w apps/web
```

متغیرهای لازم در `apps/web/.env`:

- `DATABASE_URL` — اتصال PostgreSQL production
- `OPENAI_API_KEY` — فقط زمانی لازم است که لایهٔ AI واقعی فعال شود

برای health check از `GET /api/health` استفاده کنید؛ پاسخ سالم `{ "status": "ok" }` است. فایل‌های آپلودی فعلاً در `public/uploads` ذخیره می‌شوند؛ در محیط چندنمونه‌ای باید این مسیر روی volume پایدار یا object storage mount شود.

## استقرار با Docker

Docker خودِ PostgreSQL را هم اجرا می‌کند؛ نصب جداگانهٔ دیتابیس لازم نیست. روی سرور دارای Docker Engine و Compose v2، از ریشهٔ پروژه:

```bash
npm run docker:setup   # ساخت .env با رمز تصادفی URL-safe، دسترسی 600
npm run docker:up      # بیلد و اجرای db + migrate + web
npm run docker:ps
npm run docker:logs
```

`docker:setup` فقط یک بار فایل `.env` را می‌سازد و رمز را داخل آن می‌نویسد؛ رمز را در ترمینال چاپ نمی‌کند و در Git هم قرار نمی‌گیرد. اگر `.env` از قبل وجود داشته باشد، بازنویسی نمی‌شود. برای جایگزینی آگاهانه: `bash scripts/setup-env.sh --force`.

- `POSTGRES_PASSWORD` — رمز دیتابیس؛ تولیدشده توسط اسکریپت
- `DATABASE_URL` — اتصال `db:5432` با همان رمز؛ رمز URL-safe است و نیازی به percent-encoding ندارد
- `WEB_PORT` — اختیاری؛ پورت loopback پیش‌فرض `3000`

اگر رمز را دستی عوض می‌کنید، هر دو مقدار را هماهنگ نگه دارید و رمز را URL-encode کنید. این تنظیم برای دیتابیس جدید Compose است؛ دادهٔ دیتابیس قبلی VPS خودکار منتقل نمی‌شود.

Compose ابتدا سلامت PostgreSQL را بررسی می‌کند، سپس migration را با image جدا اجرا می‌کند و فقط پس از موفقیت آن اپ را بالا می‌آورد. اجرای مجدد پس از تغییر کد:

```bash
docker compose build --pull
docker compose up -d db
docker compose run --rm migrate
docker compose up -d --no-deps web
```

اپ با Node.js 22 و کاربر غیر root اجرا می‌شود؛ health check آن `/api/health` است. پورت پیش‌فرض فقط روی loopback سرور منتشر می‌شود؛ برای انتشار عمومی، reverse proxy دارای HTTPS را به پورت `3000` متصل کنید. اگر سرویس قبلی همین پورت را گرفته است، `WEB_PORT` را تغییر دهید و سرویس قبلی را بدون برنامهٔ انتقال متوقف نکنید.

`npm run docker:up` پیش از build پورت مقصد را بررسی می‌کند. اگر پورت را کانتینر دیگری گرفته باشد (مثلاً `Bind for 0.0.0.0:3000 failed: port is already allocated`)، با پیام روشن و نام آن کانتینر متوقف می‌شود. راه‌حل: پورت دیگری بدهید:

```bash
WEB_PORT=3001 npm run docker:up
```

یا `WEB_PORT=3001` را در `.env` بگذارید و `docker compose up -d` را اجرا کنید.

volumeهای `postgres-data` و `uploads-data` مستقل از عمر container هستند. برای دادهٔ production backup جدا داشته باشید؛ از `docker compose down -v` استفاده نکنید مگر با قصد حذف کامل داده‌ها. PostgreSQL هیچ پورت عمومی منتشر نمی‌کند. فایل‌های محیطی، پیوست‌ها و ابزارهای توسعه از build context حذف شده‌اند.

اگر سرویس backend شما unhealthy می‌شود، اول `docker compose logs --tail=200 migrate web` را بخوانید؛ شایع‌ترین علت، نامعتبر بودن `DATABASE_URL` یا اجرا نشدن migration پیش از بالا آمدن اپ است.

اگر `migrate` با `exit 1` تمام می‌شود، علت را فقط از لاگ همان سرویس بخوانید:

```bash
docker compose logs --tail=100 migrate
```

- `P1000` یا `Authentication failed`: رمز volume با `.env` یکی نیست؛ بخش بعدی را ببینید.
- هر خطای SQL دیگر: متن کامل migration و خط مربوط را نگه دارید. `migration_lock.toml` باید در `apps/web/prisma/migrations/` و همراه migrationها commit شده باشد.

`npm run docker:up` پیش از بیلد، رمز volume قدیمی را همگام می‌کند؛ اگر مستقیم `docker compose up -d --build` اجرا می‌کنید، ابتدا `npm run docker:sync-db-password` را اجرا کنید.

### خطای `P1000` یا «رمز دیتابیس نامعتبر است»

PostgreSQL مقدار `POSTGRES_PASSWORD` را فقط هنگام **اولین ساخت** دادهٔ خالی اعمال می‌کند. اگر volume `postgres-data` از قبل با رمز دیگری ساخته شده باشد، تغییر `.env` رمز داخل دیتابیس را عوض نمی‌کند. برای همگام‌سازی بدون حذف داده:

```bash
npm run docker:sync-db-password
docker compose up -d
```

این اسکریپت فقط `ALTER USER` را روی دیتابیس در حال اجرا اعمال می‌کند؛ جدول‌ها و ردیف‌ها دست‌نخورده می‌مانند و رمز را چاپ نمی‌کند. اگر کاربر `tarhyar` دسترسی تغییر رمز خودش را ندارد، همان دستور را به‌صورت دستی با کاربر `postgres` اجرا کنید. هرگز برای رفع این خطا `docker compose down -v` نزنید؛ آن دستور داده‌ها را حذف می‌کند.

پیش از اتصال، اسکریپت `.env` را مثل خود Compose می‌خواند: `\r\n` ویندوز، `export`، فاصلهٔ اضافه و کوتیشن‌های تکی/دوتایی را می‌پذیرد و سپس بررسی می‌کند که رمز `DATABASE_URL` (پس از percent-decode) با `POSTGRES_PASSWORD` یکی باشد. اگر یکی نبود، با پیام مشخص متوقف می‌شود؛ راه درست، ساخت دوبارهٔ هر دو با `bash scripts/setup-env.sh --force` است. برای رمز دستی با کاراکترهای خاص، مقدار داخل `DATABASE_URL` را URL-encode کنید (مثلاً `@` → `%40`).

اولویت خواندن مثل Compose است: متغیر شلِ غیرخالی بر `.env` مقدم است. برای دیدن منبع و شکل مقادیر، بدون افشای رمز:

```bash
npm run docker:sync-db-password -- --diagnose
```

اگر `POSTGRES_PASSWORD is empty or missing` دیدید، یعنی نه در شل و نه در `.env` مقدار دارد. در این حالت `.env` را با `npm run docker:setup -- --force` بازسازی کنید و مطمئن شوید متغیر کهنه‌ای در شل تنظیم نکرده‌اید (`unset POSTGRES_PASSWORD DATABASE_URL`).

اسکریپت‌ها با bash 3.2 و awk سیستم macOS هم سازگارند و به افزونه‌های مخصوص GNU sed وابسته نیستند؛ روی macOS و لینوکس یک رفتار دارند.

## لایسنس

Apache License 2.0 — جزئیات در [LICENSE](./LICENSE).
