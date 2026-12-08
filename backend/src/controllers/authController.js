const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../../models');

// Функция для проверки email через внешнее API
const checkEmailViaAPI = async (email) => {
    try {
        // Используем публичное API для валидации email (usercheck.com)
        const response = await fetch(`https://api.usercheck.com/email/${encodeURIComponent(email)}`, {
            headers: { 'Accept': 'application/json' }
        });
        
        if (!response.ok) {
            throw new Error('API недоступен или вернул ошибку');
        }
        
        const data = await response.json();
        // Поле disposable = true означает, что почта одноразовая
        return { isDisposable: data.disposable === true };
    } catch (error) {
        console.error('Ошибка при обращении к API проверки email:', error.message);
        // Если API упал, возвращаем null, чтобы контроллер выдал ошибку 502
        return null; 
    }
};

// Генерация JWT
const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );
};

const AuthController = {
    // POST /auth/register - регистрация с проверкой email
    register: async (req, res, next) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ error: 'Email и пароль обязательны' });
            }

            if (password.length < 6) {
                return res.status(400).json({ error: 'Пароль должен быть минимум 6 символов' });
            }

            // === ВНЕШНЕЕ API: Проверка на одноразовость при регистрации ===
            const checkResult = await checkEmailViaAPI(email);
            
            if (checkResult === null) {
                return res.status(502).json({ 
                    error: 'Сервис проверки email временно недоступен. Попробуйте позже.' 
                });
            }
            
            if (checkResult.isDisposable) {
                return res.status(400).json({ 
                    error: 'Регистрация с одноразовых почт запрещена. Используйте постоянный email.' 
                });
            }
            // ==============================================================

            const existingUser = await User.findOne({ where: { email } });
            if (existingUser) {
                return res.status(409).json({ error: 'Пользователь с таким email уже существует' });
            }

            const passwordHash = await bcrypt.hash(password, 10);

            const user = await User.create({
                email,
                passwordHash,
                role: 'user'
            });

            const token = generateToken(user);

            res.status(201).json({
                message: 'Пользователь зарегистрирован',
                user: user.toJSON(),
                token
            });
        } catch (error) {
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({ error: error.errors.map(e => e.message).join(', ') });
            }
            if (error.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({ error: 'Email уже занят' });
            }
            next(error);
        }
    },

    // POST /auth/login - вход
    login: async (req, res, next) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ error: 'Email и пароль обязательны' });
            }

            const user = await User.findOne({ where: { email } });
            if (!user) {
                return res.status(401).json({ error: 'Неверный email или пароль' });
            }

            const isValidPassword = await bcrypt.compare(password, user.passwordHash);
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Неверный email или пароль' });
            }

            const token = generateToken(user);

            res.json({
                message: 'Вход выполнен',
                user: user.toJSON(),
                token
            });
        } catch (error) {
            next(error);
        }
    },

    // GET /auth/profile - данные текущего пользователя
    getProfile: async (req, res, next) => {
        try {
            const user = await User.findByPk(req.user.id);
            if (!user) {
                return res.status(404).json({ error: 'Пользователь не найден' });
            }
            res.json(user.toJSON());
        } catch (error) {
            next(error);
        }
    },

    // GET /auth/users - список всех пользователей (только admin)
    getAllUsers: async (req, res, next) => {
        try {
            const users = await User.findAll({
                attributes: { exclude: ['passwordHash'] },
                order: [['id', 'ASC']]
            });
            res.json(users);
        } catch (error) {
            next(error);
        }
    },

    // GET /auth/all-users - для формы шаринга
    getUsersForSharing: async (req, res, next) => {
        try {
            const users = await User.findAll({
                attributes: ['id', 'email'],
                order: [['email', 'ASC']]
            });
            const filteredUsers = users.filter(u => u.email !== req.user.email);
            res.json(filteredUsers);
        } catch (error) {
            next(error);
        }
    },

    // DELETE /auth/users/:id - удаление пользователя (только admin)
    deleteUser: async (req, res, next) => {
        try {
            const { id } = req.params;
            
            if (Number(id) === Number(req.user.id)) {
                return res.status(400).json({ error: 'Вы не можете удалить свой собственный аккаунт' });
            }

            const user = await User.findByPk(id);
            if (!user) {
                return res.status(404).json({ error: 'Пользователь не найден' });
            }

            await user.destroy();
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
};

module.exports = AuthController;