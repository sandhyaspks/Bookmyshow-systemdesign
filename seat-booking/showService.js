const { v4: uuidv4 } = require('uuid');

const createShow = () => {
  const showId = uuidv4();
  const seats = {};
  for (let i = 1; i <= 30; i++) seats[`A${i}`] = 'AVAILABLE';
  return { showId, seats };
};

module.exports = { createShow };
