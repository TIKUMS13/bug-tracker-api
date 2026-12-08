# --- Этап 1: Сборка ---
FROM node:20-alpine AS builder

WORKDIR /app

# Копируем зависимости и устанавливаем их
COPY package*.json ./
RUN npm ci

# Копируем исходный код и собираем проект
COPY . .
RUN npm run build

# --- Этап 2: Раздача через Nginx ---
FROM nginx:alpine

# Копируем собранные файлы из первого этапа в папку Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Открываем стандартный порт Nginx
EXPOSE 80

# Запускаем Nginx
CMD ["nginx", "-g", "daemon off;"]