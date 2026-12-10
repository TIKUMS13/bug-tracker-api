const dns = require('dns');
// Публичные DNS нужны только локально (Atlas SRV); они не резолвят *.railway.internal
if (process.env.MONGO_DNS_SERVERS) {
    dns.setServers(process.env.MONGO_DNS_SERVERS.split(','));
}

const mongoose = require('mongoose');

async function connectMongo() {
    try {
        await mongoose.connect(process.env.MONGO_URI || process.env.MONGO_URL);
        console.log('✅ Подключение к MongoDB установлено');
    } catch (err) {
        console.error('❌ Ошибка подключения к MongoDB:', err.message);
        throw err;
    }
}

module.exports = connectMongo;