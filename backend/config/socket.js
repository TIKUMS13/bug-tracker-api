const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io = null;

function initSocket(httpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        }
    });

    // Middleware: проверка JWT при подключении
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth?.token;
            if (!token) return next(new Error('Требуется авторизация'));

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.user = decoded;
            next();
        } catch (err) {
            next(new Error('Неверный токен'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`🔌 Подключён: ${socket.user.email} (socket ${socket.id})`);

        // Подключение к комнате бага
        socket.on('join-bug', (bugId) => {
            const room = `bug:${bugId}`;
            socket.join(room);
            console.log(`${socket.user.email} вошёл в комнату ${room}`);

            // Собираем список всех, кто уже в комнате (включая только что вошедшего)
            const clients = io.sockets.adapter.rooms.get(room);
            const usersInRoom = [];
            if (clients) {
                for (const clientId of clients) {
                    const clientSocket = io.sockets.sockets.get(clientId);
                    if (clientSocket && clientSocket.user) {
                        usersInRoom.push(clientSocket.user.email);
                    }
                }
            }

            // Отправляем полный список новому пользователю
            socket.emit('room-users', { users: usersInRoom });

            // Уведомляем остальных, что пришел новый
            socket.to(room).emit('user-joined', {
                email: socket.user.email,
                socketId: socket.id
            });
        });

        // Выход из комнаты
        socket.on('leave-bug', (bugId) => {
            const room = `bug:${bugId}`;
            socket.leave(room);
            socket.to(room).emit('user-left', {
                email: socket.user.email,
                socketId: socket.id
            });
        });

        // Индикатор набора текста
        socket.on('typing', ({ bugId, isTyping }) => {
            socket.to(`bug:${bugId}`).emit('user-typing', {
                email: socket.user.email,
                isTyping
            });
        });

        socket.on('disconnect', () => {
            console.log(`❌ Отключён: ${socket.user?.email} (socket ${socket.id})`);
        });
    });

    return io;
}

function getIO() {
    if (!io) throw new Error('Socket.IO не инициализирован');
    return io;
}

module.exports = { initSocket, getIO };