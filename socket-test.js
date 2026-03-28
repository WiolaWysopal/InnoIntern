const { io } = require('socket.io-client');

const token =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2MjM1NGM1MC03ZmQxLTQ4MDgtYmY1OC02YTU3NjdiZGFjNzciLCJwcm9maWxlSWQiOiIzOTE2NDI2MC01NjhhLTQ0M2ItOGZlMS1mOGI1NzA2Zjc2NGQiLCJpYXQiOjE3NzQ3MjgzNDYsImV4cCI6MTc3NDcyOTI0Nn0.riY1AijVUwvP8XgOaA2dT-4e9MOvK93QEToYgUl0Wz0';
const chatId = 'e8132c18-49b6-4bfc-9ad9-4a2b111a7c7b';

const socket = io('http://localhost:3001/chat', {
  auth: { token },
  withCredentials: true,
});

let createdMessageId = null;

socket.on('connect', () => {
  console.log('Connected:', socket.id);

  socket.emit('chat:join', { chatId });

  setTimeout(() => {
    socket.emit('message:send', {
      chatId,
      content: 'Hello with attachment',
      assetIds: ['12ce8d44-53a2-49a6-8c4e-38eef0db0b17'],
    });
  }, 1000);
});

socket.on('chat:joined', (data) => {
  console.log('chat:joined:', data);
});

socket.on('message:created', (data) => {
  console.log('message:created:', data);

  if (!createdMessageId) {
    createdMessageId = data.id;

    setTimeout(() => {
      socket.emit('message:edit', {
        messageId: createdMessageId,
        content: 'Edited from socket test',
      });
    }, 1000);

    setTimeout(() => {
      socket.emit('message:delete', {
        messageId: createdMessageId,
      });
    }, 2000);
  }
});

socket.on('message:updated', (data) => {
  console.log('message:updated:', data);
});

socket.on('message:deleted', (data) => {
  console.log('message:deleted:', data);
});

socket.on('typing:started', (data) => {
  console.log('typing:started:', data);
});

socket.on('typing:stopped', (data) => {
  console.log('typing:stopped:', data);
});

socket.on('connect_error', (error) => {
  console.error('Connect error:', error.message);
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});
