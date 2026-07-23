# مرحله بیلد
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# کپی فایل‌های پکیج متعلق به ai-service
COPY apps/ai-service/package*.json ./

# نصب پکیج‌ها
RUN npm install

# کپی کردن سورس‌کد ai-service و پوشه proto از روت
COPY apps/ai-service/ ./
COPY proto/ ./proto/

# بیلد پروژه NestJS
RUN npm run build

# مرحله اجرا (Production)
FROM node:20-alpine

WORKDIR /usr/src/app

COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/proto ./proto
COPY --from=builder /usr/src/app/package*.json ./

EXPOSE 3000

CMD ["node", "dist/main"]