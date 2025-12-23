let io;

const setIo = (server) => {
  const { Server } = require('socket.io');
  io = new Server(server, { cors: { origin: '*' } });
  io.on('connection', socket => console.log('Client connected', socket.id));
  return io;
};

module.exports = { setIo, io };
