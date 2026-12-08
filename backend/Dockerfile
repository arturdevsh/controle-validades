FROM node:22-alpine
WORKDIR /app

# Copia primeiro só o que o "npm ci" precisa. Assim o Docker reaproveita a camada
# de dependências em cache quando só o código muda.
COPY package*.json prisma.config.ts ./
COPY prisma ./prisma
# --omit=dev: a imagem de produção não leva vitest, typescript etc.
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
EXPOSE 3000

# Aplica as migrations pendentes no banco e depois inicia a API
CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]
