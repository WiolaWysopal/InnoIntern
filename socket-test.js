const { io } = require('socket.io-client');

const token = 'ACCESS_TOKEN_PASTE_HERE';
const chatId = 'CHAT_ID_PASTE_HERE';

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
      assetIds: ['ASSETS_ID_PASTE_HERE'],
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

socket.on('notification:new', (data) => {
  console.log('notification:new:', data);
});
