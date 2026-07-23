"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.randomDelay = void 0;
exports.generateFakeLLMStream = generateFakeLLMStream;
const randomDelay = (min = 50, max = 200) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};
exports.randomDelay = randomDelay;
const pickRandom = (items) => {
    return items[Math.floor(Math.random() * items.length)];
};
const generateId = () => {
    return Math.random()
        .toString(36)
        .substring(2, 10);
};
const fakeThinking = [
    'در حال تحلیل درخواست',
    'در حال بررسی اطلاعات ورودی',
    'در حال ساخت پاسخ بهینه',
    'در حال پردازش الگوهای معنایی',
    'در حال شبیه‌سازی مدل زبانی',
];
const fakeInsights = [
    'ساختار درخواست نشان می‌دهد که نیاز به یک پاسخ دقیق وجود دارد.',
    'بر اساس تحلیل اولیه چندین مسیر احتمالی برای پاسخ وجود دارد.',
    'اطلاعات دریافت شده پردازش شد و بهترین نتیجه انتخاب گردید.',
    'مدل با استفاده از الگوهای زبانی پاسخ نهایی را تولید می‌کند.',
];
const fakeSuggestions = [
    'پیشنهاد می‌شود این رویکرد را با معماری event-driven ترکیب کنید.',
    'برای مقیاس بالا بهتر است این فرآیند به چند مرحله تقسیم شود.',
    'استفاده از cache می‌تواند زمان پاسخ را کاهش دهد.',
    'این طراحی قابلیت توسعه برای workloadهای بزرگ را دارد.',
];
const generateRandomNumber = () => {
    return Math.floor(Math.random() * 10000);
};
async function* generateFakeLLMStream(prompt) {
    const responses = [
        `
    تحلیل درخواست:
    ${prompt}

    ${pickRandom(fakeThinking)} ...
    
    شناسه پردازش:
    ${generateId()}

    نتیجه:
    ${pickRandom(fakeInsights)}

    ${pickRandom(fakeSuggestions)}

    مقدار confidence:
    ${generateRandomNumber() / 100}%

    پایان پردازش.
    `,
        `
    پاسخ هوش مصنوعی شبیه سازی شده:

    ورودی کاربر:
    ${prompt}

    مرحله اول:
    استخراج مفهوم اصلی درخواست.

    مرحله دوم:
    ${pickRandom(fakeInsights)}

    مرحله سوم:
    ایجاد پاسخ:
    ${pickRandom(fakeSuggestions)}

    Request ID:
    ${generateId()}

    عملیات با موفقیت انجام شد.
    `,
        `
    گزارش مدل:

    Prompt دریافت شده:
    ${prompt}

    وضعیت:
    COMPLETED

    تحلیل:
    ${pickRandom(fakeInsights)}

    پیشنهاد:
    ${pickRandom(fakeSuggestions)}

    Token generated:
    ${generateRandomNumber()}

    این پاسخ توسط Fake LLM Engine تولید شده است.
    `,
    ];
    const response = pickRandom(responses);
    const words = response
        .trim()
        .split(/\s+/);
    for (const word of words) {
        await new Promise((resolve) => setTimeout(resolve, (0, exports.randomDelay)(30, 250)));
        yield word + ' ';
    }
}
//# sourceMappingURL=llm-faker.js.map