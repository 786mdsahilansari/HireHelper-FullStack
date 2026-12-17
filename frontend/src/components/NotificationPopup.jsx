import { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { AnimatePresence, motion } from 'framer-motion';
import './NotificationPopup.css';

const NotificationPopup = () => {
      const socket = useSocket();
      const [notifications, setNotifications] = useState([]);

      useEffect(() => {
            if (socket) {
                  socket.on('notification', (data) => {
                        const id = Date.now();
                        setNotifications((prev) => [...prev, { id, ...data }]);

                        // Auto-remove after 5 seconds
                        setTimeout(() => {
                              setNotifications((prev) => prev.filter((n) => n.id !== id));
                        }, 5000);
                  });

                  return () => socket.off('notification');
            }
      }, [socket]);

      return (
            <div className="notification-popup-container">
                  <AnimatePresence>
                        {notifications.map((n) => (
                              <motion.div
                                    key={n.id}
                                    initial={{ opacity: 0, x: 50, scale: 0.9 }}
                                    animate={{ opacity: 1, x: 0, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    className={`notification-popup ${n.type || 'info'}`}
                              >
                                    <div className="popup-icon">
                                          {n.type === 'success' ? '✅' : '🔔'}
                                    </div>
                                    <div className="popup-content">
                                          <h4>{n.title || 'New Notification'}</h4>
                                          <p>{n.message}</p>
                                    </div>
                                    <button
                                          className="popup-close"
                                          onClick={() => setNotifications(prev => prev.filter(item => item.id !== n.id))}
                                    >
                                          &times;
                                    </button>
                              </motion.div>
                        ))}
                  </AnimatePresence>
            </div>
      );
};

export default NotificationPopup;
