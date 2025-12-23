const { redisClient } = require('./db');
const { getSeatStatus } = require('./booking');

const initSubscriber = (io) => {
  const subscriber = redisClient.duplicate();
  subscriber.connect().then(async () => {
    await subscriber.pSubscribe('__keyevent@0__:expired', async (key) => {
      if (key.startsWith('seat:')) {
        const parts = key.split(':'); // seat:showId:seatId
        const showId = parts[1];
        const status = await getSeatStatus(showId);
        io.emit(`update-${showId}`, status);  // now io is defined
      }
    });
  });
};

module.exports = { initSubscriber };
