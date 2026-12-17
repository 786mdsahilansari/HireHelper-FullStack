import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useAuth } from './AuthContext';
import { connectSocket, disconnectSocket } from '../socket';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
      const [socket, setSocket] = useState(null);
      const { user } = useAuth();
      const lastUserId = useRef(null);

      useEffect(() => {
            const userId = user?._id || user?.id;

            // Only re-initialize if the user ID actually changed to prevent loops
            if (userId && userId !== lastUserId.current) {
                  console.log('SocketProvider: Initializing connection for user:', userId);
                  lastUserId.current = userId;
                  const s = connectSocket(userId);
                  setSocket(s);
            } else if (!userId) {
                  console.log('SocketProvider: No user, disconnecting');
                  lastUserId.current = null;
                  disconnectSocket();
                  setSocket(null);
            }

            // Note: We don't disconnect on cleanup here to maintain the singleton persistence
            // across dashboard sub-page navigations.
      }, [user?._id, user?.id]);

      return (
            <SocketContext.Provider value={socket}>
                  {children}
            </SocketContext.Provider>
      );
};
