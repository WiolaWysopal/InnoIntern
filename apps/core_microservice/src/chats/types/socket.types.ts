import { Socket } from 'socket.io';

export type SocketUser = {
  userId: string;
  profileId: string;
};

export type AuthedSocket = Socket & {
  user?: SocketUser;
};
