const { createClient } = require('redis');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'vein-sterling-megasmart-52403.db.redis.io',
        port: 16093
    }
});


module.exports = redisClient;

