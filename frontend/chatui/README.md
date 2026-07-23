# Chat UI

یک رابط کاربری Next.js (App Router + TypeScript + Tailwind) برای یک چت‌بات، بدون احراز هویت.
شامل: لیست/ساخت/حذف کانورسیشن، لود تاریخچه‌ی پیام‌ها، و استریم پاسخ AI با SSE.

## نصب

```bash
npm install
cp .env.local.example .env.local
```

فایل `.env.local` را باز کن و آدرس بک‌اند را تنظیم کن:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

## اجرا

⚠️ چون بک‌اند خودت روی پورت 3000 اجرا می‌شود، این پروژه به‌صورت پیش‌فرض روی پورت **3001** بالا می‌آید
(داخل `package.json` تنظیم شده: `next dev -p 3001`).

```bash
npm run dev
```

سپس مرورگر را روی `http://localhost:3001` باز کن. بک‌اندت باید همزمان روی `http://localhost:3000` در حال اجرا باشد.

## ساختار

```
app/
  layout.tsx        # فونت‌ها و layout اصلی
  page.tsx           # صفحه‌ی اصلی: state management و اتصال sidebar + chat
  globals.css
components/
  Sidebar.tsx         # لیست کانورسیشن‌ها + دکمه‌ی ساخت/حذف
  ChatArea.tsx         # لیست پیام‌ها + composer
  MessageBubble.tsx    # حباب پیام (user/assistant)
lib/
  api.ts               # همه‌ی تماس‌های REST + پارسر استریم SSE
types/
  index.ts
```

## نکته درباره‌ی استریم (`/chat`)

تابع `streamChat` در `lib/api.ts` به هر دو فرمت واکنش نشان می‌دهد:

- استریم استاندارد SSE با خطوط `data: ...`
- متن خام چانک‌شده بدون prefix (که با توجه به خروجی curl که فرستادی محتمل‌تره)

اگر بک‌اند فرمت متفاوتی داشت (مثلاً JSON در هر چانک، یا رویداد پایان مشخص)، همین یک تابع را باید ویرایش کنی؛
بقیه‌ی UI به این جزئیات وابسته نیست.

## API مورد انتظار

- `POST /conversations` → `{ id, title, createdAt }`
- `GET /conversations` → `{ conversations: [...] }`
- `DELETE /conversations/:id`
- `GET /conversations/:id/messages` → `{ messages: [...] }`
- `POST /chat` با بدنه‌ی `{ conversationId, prompt }` → استریم SSE از متن پاسخ
