const socketIO = require('socket.io');

let io;
const connectedUsers = new Map();

module.exports = (server) => {
  io = socketIO(server, {
    cors: {
       origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
       methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    socket.on('register', (userId) => {
       connectedUsers.set(userId, socket.id);
    });

    socket.on('disconnect', () => {
       console.log('Client disconnected:', socket.id);
       for (let [key, value] of connectedUsers.entries()) {
           if (value === socket.id) connectedUsers.delete(key);
       }
    });
  });
};

module.exports.emitNotification = (userId, message) => {
   if(io && connectedUsers.has(userId)) {
      io.to(connectedUsers.get(userId)).emit('notification', { message, time: new Date() });
   }
};
