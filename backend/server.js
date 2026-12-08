require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const app = express();

const { sequelize } = require('./models');
const connectMongo = require('./config/mongo');
const { initSocket } = require('./config/socket');
const bugRoutes = require('./src/routes/bugRoutes');
const mongoBugRoutes = require('./src/routes/mongoBugRoutes');
const authRoutes = require('./src/routes/authRoutes');
const errorHandler = require('./src/middleware/errorHandler');
const authMiddleware = require('./src/middleware/auth');

app.use(cors());
app.use(express.json());

// Тестовый HTML-клиент для ЛР7
app.use(express.static('public'));

app.use('/auth', authRoutes);
app.use('/bugs', authMiddleware, bugRoutes);
app.use('/mongo/bugs', authMiddleware, mongoBugRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

async function start() {
    try {
        await sequelize.authenticate();
        console.log('✅ Подключение к PostgreSQL установлено');

        await connectMongo();

        const server = http.createServer(app);
        initSocket(server);

        server.listen(PORT, () => {
            console.log(`🚀 Сервер Bug Tracker запущен на http://localhost:${PORT}`);
            console.log(`🔌 WebSocket готов к подключениям`);
        });
    } catch (error) {
        console.error('❌ Ошибка подключения к БД:', error.message);
        process.exit(1);
    }
}
start();