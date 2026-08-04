import { io, Socket } from 'socket.io-client';
const SOCKET_URL = process.env.NEXT_PUBLIC_BACKEND_URL
declare global {
  var globalSocket: Socket | undefined;
}
export const socket: Socket =
  globalThis.globalSocket ||
  io(SOCKET_URL, {
    autoConnect: false,
    transports: ['websocket'],
    reconnection: true,
  });
if (process.env.NODE_ENV !== 'production') {
  globalThis.globalSocket = socket;
}

export const addAuthInSocket = (token: string | null) => {
  socket.auth = { token: token ? `Bearer ${token}` : null }
  if (socket.connected) {
    socket.disconnect();
    setTimeout(() => {
      socket.connect();
    }, 50);
  } else {
    socket.connect();
  }
}