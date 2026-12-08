# Используем легковесный образ Node.js
FROM node:20-alpine

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем файлы зависимостей
COPY package*.json ./

# Устанавливаем только production-зависимости (без nodemon и т.д.)
RUN npm ci --only=production

# Копируем весь остальной код
COPY . .

# Открываем порт, который слушает наш сервер
EXPOSE 3000

# Команда запуска
CMD ["node", "server.js"]