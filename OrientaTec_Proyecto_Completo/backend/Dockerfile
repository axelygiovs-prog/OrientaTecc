# ─────────────────────────────────────────────────────────
# OrientaTec — Node.js Backend (Express + Socket.IO)
# ─────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# ─── Runtime stage ───────────────────────────────────────
FROM node:20-alpine

RUN npm install -g pm2

WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY . .

EXPOSE 3001

CMD ["pm2-runtime", "ecosystem.config.js"]
