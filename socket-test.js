const { io } = require('socket.io-client');

const token =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIzMDc5YjczMC1kMTQyLTRiYzQtYjg2Zi1mZDM2NGIzOWM1MTEiLCJwcm9maWxlSWQiOiJmZjk0NWQ2OS0yZWM1LTRmMjgtYTA1Yy0wNjE5OTJkNWUwODMiLCJpYXQiOjE3NzQ3MTI3ODIsImV4cCI6MTc3NDcxMzY4Mn0.LuEBQlyTaWCPtvF1zmDj0XVMQRyskcwE8KSUdx0Lxfo';
const chatId = '037955cf-8333-468e-ab3e-9fa61bbb7a41';

const socket = io('http://localhost:3001/chat', {
  auth: {
    token,
  },
  withCredentials: true,
});

socket.on('connect', () => {
  console.log('Connected:', socket.id);

  socket.emit('chat:join', { chatId }, (response) => {
    console.log('chat:join response:', response);
  });

  setTimeout(() => {
    socket.emit('message:send', {
      chatId,
      content: 'Hello from socket test',
    });
  }, 1000);

  setTimeout(() => {
    socket.emit('typing:start', { chatId });
  }, 1500);

  setTimeout(() => {
    socket.emit('typing:stop', { chatId });
  }, 2500);
});

socket.on('connect_error', (error) => {
  console.error('Connect error:', error.message);
});

socket.on('chat:joined', (data) => {
  console.log('chat:joined:', data);
});

socket.on('message:created', (data) => {
  console.log('message:created:', data);
});

socket.on('typing:started', (data) => {
  console.log('typing:started:', data);
});

socket.on('typing:stopped', (data) => {
  console.log('typing:stopped:', data);
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});
