import { io, Socket } from 'socket.io-client';

const CORE_API = process.env.NEXT_PUBLIC_CORE_API_URL;

let socket: Socket | null = null;

export function connectChatSocket(token: string) {
  if (socket) {
    return socket;
  }

  socket = io(`${CORE_API}/chat`, {
    auth: {
      token,
    },
    withCredentials: true,
  });

  return socket;
}

export function getChatSocket() {
  return socket;
}

export function disconnectChatSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
