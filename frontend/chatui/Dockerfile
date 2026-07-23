FROM node:20-alpine AS builder
WORKDIR /usr/src/app

COPY frontend/chatui/package*.json ./
RUN npm install

COPY frontend/chatui/ ./
RUN npm run build

FROM node:20-alpine
WORKDIR /usr/src/app
ENV NODE_ENV=production

COPY --from=builder /usr/src/app/.next/standalone ./
COPY --from=builder /usr/src/app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]