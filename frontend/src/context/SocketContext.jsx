import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { fetchUnreadCounts, API_URL } from '../api';
import toast, { Toaster } from 'react-hot-toast';

const SOCKET_URL = API_URL.replace('/api', '');

const SocketContext = createContext();

export const useSocket = () => {
    return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
    const { user } = useAuth();
    const [socket, setSocket] = useState(null);
    const [unreadCounts, setUnreadCounts] = useState({});
    const [totalUnreadCount, setTotalUnreadCount] = useState(0);
    const [onlineUsers, setOnlineUsers] = useState([]);


    // Initial Fetch of Unread Counts
    useEffect(() => {
        if (user) {
            fetchUnreadCounts().then(({ data }) => {
                setUnreadCounts(data);
                updateTotal(data);
            }).catch(err => console.error("Failed to fetch unread counts", err));
        }
    }, [user]);

    const updateTotal = (counts) => {
        const total = Object.values(counts).reduce((acc, curr) => acc + curr, 0);
        setTotalUnreadCount(total);
    };

    useEffect(() => {
        if (!user) return;

        const newSocket = io(SOCKET_URL);
        setSocket(newSocket);

        newSocket.emit('join_chat', user._id);

        newSocket.on('receive_message', (message) => {
            // If we are getting a message, increment unread count
            // Note: If user is on the chat page with this sender, 
            // we will handle marking read there, but here we just increment.
            // We can listen to a custom event from Chat page to "cancel" this if needed, 
            // or just let Chat page call markMessagesAsRead which updates backend, 
            // but strictly for frontend state:

            setUnreadCounts(prev => {
                const newCounts = { ...prev, [message.sender]: (prev[message.sender] || 0) + 1 };
                updateTotal(newCounts);
                return newCounts;
            });

            // Show Toast Notification if not on chat page? 
            // Or always show simple toast "New message from X"
            toast(`New message received`, {
                icon: '💬',
                position: 'top-right',
            });
        });

        newSocket.on('get_online_users', (users) => {
            setOnlineUsers(users);
        });

        // Cleanup

        return () => {
            newSocket.disconnect();
        };

    }, [user]);

    // Helper to clear unread locally
    const markLocalAsRead = (senderId) => {
        setUnreadCounts(prev => {
            const newCounts = { ...prev };
            delete newCounts[senderId];
            updateTotal(newCounts);
            return newCounts;
        });
    };

    const value = {
        socket,
        unreadCounts,
        totalUnreadCount,
        onlineUsers,
        markLocalAsRead
    };


    return (
        <SocketContext.Provider value={value}>
            {children}
            <Toaster />
        </SocketContext.Provider>
    );
};
