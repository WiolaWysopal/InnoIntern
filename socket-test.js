const { io } = require('socket.io-client');

const token =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjNjRiNGNjZi1hNjJkLTRiMjEtODhkOC0xZWExZWZjZWZmNTYiLCJwcm9maWxlSWQiOiIzN2IzMTEyYy04YjMyLTQ4ZTEtOGJmNS1mMTMwMzE4YTI5NmMiLCJpYXQiOjE3NzQ3MzA1MDAsImV4cCI6MTc3NDczMTQwMH0.EaLkm2ehHkvuEfZSRQUmbdktv1eUfWn5h-t0T6Wu2-o';
const chatId = 'f7f21c82-88d4-4164-93e5-f249c53a7afe';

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
      assetIds: ['645d05db-1ddd-4248-9d4d-e000f3e7c2ac'],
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
