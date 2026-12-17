import { io } from 'socket.io-client';

/**
 * Socket.io Singleton instance
 * Prevents multiple connections and provides a single point of interaction.
 */

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

let socket = null;

export const getSocket = () => {
      if (!socket) {
            socket = io(SOCKET_URL, {
                  reconnection: true,
                  reconnectionAttempts: 5,
                  reconnectionDelay: 1000,
                  autoConnect: false, // Don't connect until requested
            });

            socket.on('connect', () => {
                  console.log('Socket connected:', socket.id);
            });

            socket.on('disconnect', (reason) => {
                  console.log('Socket disconnected:', reason);
            });

            socket.on('connect_error', (error) => {
                  console.error('Socket connection error:', error);
            });
      }
      return socket;
};

export const connectSocket = (userId) => {
      const s = getSocket();
      if (!s.connected) {
            s.connect();
            if (userId) {
                  s.emit('join', userId);
            }
      }
      return s;
};

export const disconnectSocket = () => {
      if (socket) {
            socket.disconnect();
      }
};

export default getSocket;
