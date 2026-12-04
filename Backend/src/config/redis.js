const { createClient } = require('redis');

const client = createClient({
    username: 'default',
    password: '3G45oqykydmcwOG7Jm8K82h0dQDQfDsy',
    socket: {
        host: 'camp-natural-pet-31516.db.redis.io',
        port: 15807
    }
});

module.exports = redisClient;
