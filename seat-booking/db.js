const { Sequelize } = require('sequelize');
const redis = require('redis');

const sequelize = new Sequelize('demo', 'root', 'Sandhyapkspks2005#', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

sequelize.authenticate()
  .then(() => console.log('MySQL connected'))
  .catch(err => console.log('MySQL connection error:', err));

const redisClient = redis.createClient({ url: 'redis://localhost:6379' });
redisClient.connect().then(() => console.log('Redis connected'));

module.exports = { sequelize, redisClient };
