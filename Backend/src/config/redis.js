const { createClient } = require('redis');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'camp-natural-pet-31516.db.redis.io',
        port: 15807
    }
});


module.exports = redisClient;
