# Build stage
FROM node:22-alpine AS builder

WORKDIR /tienda-sol

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

# Runtime stage
FROM node:22-alpine AS runner

WORKDIR /tienda-sol
ENV NODE_ENV=production

COPY --from=builder /tienda-sol/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /tienda-sol/.next ./.next
COPY --from=builder /tienda-sol/public ./public

# Opcional: copia config de next
COPY --from=builder /tienda-sol/next.config.mjs ./next.config.mjs

EXPOSE 3000

CMD ["npm", "start"]
