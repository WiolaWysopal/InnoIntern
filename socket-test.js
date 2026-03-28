const { io } = require('socket.io-client');

const token =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhYjY2ZWQyMC0wM2U5LTQxNWEtODhhZC1mYWZjNTg1ZjUyZTAiLCJwcm9maWxlSWQiOiJiNjk3MDAzOC02YWFmLTQyYTgtOTUzZC1jODg1YWE1MTU5MWEiLCJpYXQiOjE3NzQ3MTkyMTUsImV4cCI6MTc3NDcyMDExNX0.B4O56f50LNc2kW1fVtxN3wwTCp3gKADw8IIC2UlK_Zc';
const chatId = 'cf00cbe9-7615-466a-9d2f-dbe75f4c9f94';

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
      content: 'Hello from socket test',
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
