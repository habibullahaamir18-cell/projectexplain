import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Layout from '../components/Layout';

import ChatSidebar from '../components/ChatSidebar';
import ChatWindow from '../components/ChatWindow';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { fetchChatUsers, fetchMessages, markMessagesAsRead, fetchConversations, deleteConversation, fetchConversationsAdmin, fetchMessagesAdmin, fetchChatUsersAdmin } from '../api';

import './Chat.css';

const Chat = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Check for admin view mode
    const viewTargetUser = location.state?.viewTargetUser;
    const readOnly = location.state?.readOnly;

    // Redirect Admin away from chat ONLY if not in readOnly mode
    useEffect(() => {
        if (user && user.role === 'admin' && !readOnly) {
            navigate('/admin');
        }
    }, [user, navigate, readOnly]);

    const { socket, unreadCounts, markLocalAsRead, onlineUsers } = useSocket();


    const [conversations, setConversations] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const selectedUserRef = useRef(null);

    // Keep ref in sync
    useEffect(() => {
        selectedUserRef.current = selectedUser;
    }, [selectedUser]);

    // 1. Fetch Lists
    useEffect(() => {
        const loadData = async () => {
            try {
                if (readOnly && viewTargetUser) {
                    // Admin View: Fetch specific user's conversations
                    const convRes = await fetchConversationsAdmin(viewTargetUser._id);
                    setConversations(convRes.data);

                    // Admin View: Fetch potential contacts for target user
                    const usersRes = await fetchChatUsersAdmin(viewTargetUser._id);
                    setAllUsers(usersRes.data);
                } else {
                    // Regular View
                    const convRes = await fetchConversations();
                    setConversations(convRes.data);

                    const usersRes = await fetchChatUsers();
                    setAllUsers(usersRes.data);
                }
            } catch (error) {
                console.error("Failed to fetch chat data", error);
            }
        };
        loadData();
    }, [readOnly, viewTargetUser]);

    // Update conversations list when a new message arrives or sends
    // To keep "Last Message" up to date without full refresh, we could implement complex local state update
    // For now, simpler to re-fetch on certain events or just rely on the message appearing in the window
    // Let's at least try to update the list order/content if possible. 
    // Actually, let's keep it simple: Re-fetch conversations on socket events? 
    // Debounced refetch would be best. 

    useEffect(() => {
        if (!socket) return;
        const refreshConversations = () => {
            fetchConversations().then(res => setConversations(res.data)).catch(console.error);
        };
        socket.on('receive_message', refreshConversations);
        socket.on('message_sent', refreshConversations);
        return () => {
            socket.off('receive_message', refreshConversations);
            socket.off('message_sent', refreshConversations);
        };
    }, [socket]);


    // 3. Socket Listeners (Using context socket)
    useEffect(() => {
        if (!socket) return;

        const onReceiveMessage = (message) => {
            const current = selectedUserRef.current;
            // If the message is from the CURRENTLY open chat user
            if (current && (current._id === message.sender || current._id === message.sender._id)) {
                setMessages((prev) => [...prev, message]);
                // Since we are looking at it, mark as read immediately (or debounce)
                markMessagesAsRead(message.sender);
                markLocalAsRead(message.sender);
            }
        };

        const onMessageSent = (message) => {
            const current = selectedUserRef.current;
            // If we sent a message to the currently open chat user
            if (current && (current._id === message.receiver || current._id === message.receiver._id)) {
                setMessages((prev) => [...prev, message]);
            }
        };

        // ... update/delete handlers same as before
        const onMessageUpdated = (updatedMessage) => {
            setMessages((prev) => prev.map(msg => msg._id === updatedMessage._id ? updatedMessage : msg));
        };
        const onMessageDeleted = (messageId) => {
            setMessages((prev) => prev.filter(msg => msg._id !== messageId));
        };

        socket.on('receive_message', onReceiveMessage);
        socket.on('message_sent', onMessageSent);
        socket.on('message_updated', onMessageUpdated);
        socket.on('message_deleted', onMessageDeleted);

        return () => {
            socket.off('receive_message', onReceiveMessage);
            socket.off('message_sent', onMessageSent);
            socket.off('message_updated', onMessageUpdated);
            socket.off('message_deleted', onMessageDeleted);
        };
    }, [socket, markLocalAsRead]); // user dependency removed as socket comes from context


    // 4. Fetch Messages when a user is selected
    useEffect(() => {
        if (!selectedUser) return;

        const loadMessages = async () => {
            const currentUserId = selectedUser._id;
            try {
                let data;
                if (readOnly && viewTargetUser) {
                    // Admin View: Fetch messages between targetUser and selectedUser
                    const res = await fetchMessagesAdmin(viewTargetUser._id, currentUserId);
                    data = res.data;
                } else {
                    // Regular View
                    const res = await fetchMessages(currentUserId);
                    data = res.data;
                }

                // Race Condition Fix: Only update if the user is still selected
                if (selectedUserRef.current?._id === currentUserId) {
                    setMessages(data);

                    // Mark messages regarding this user as read (ONLY for regular user)
                    if (!readOnly && unreadCounts[currentUserId] > 0) {
                        await markMessagesAsRead(currentUserId);
                        markLocalAsRead(currentUserId);
                    }
                }

            } catch (error) {
                console.error("Failed to fetch messages", error);
            }
        };
        loadMessages();
    }, [selectedUser]); // Removed unreadCounts to avoid strict loops, relying on effect re-trigger logic or manual call


    const handleSelectUser = (userToChat) => {
        setSelectedUser(userToChat);
        setMessages([]);
    };

    const handleSendMessage = (text) => {
        if (!selectedUser || !socket) return;

        const messageData = {
            sender: user._id,
            receiver: selectedUser._id,
            content: text,
        };

        socket.emit('send_message', messageData);
    };

    const handleEditMessage = (messageId, newContent) => {
        socket.emit('edit_message', { messageId, newContent });
    };

    const handleDeleteMessage = (messageId) => {
        socket.emit('delete_message', messageId);
    };

    const handleDeleteChat = async () => {
        if (!selectedUser) return;
        try {
            await deleteConversation(selectedUser._id);
            setMessages([]); // Clear messages locally

            // Optionally remove from conversations list or refresh it
            setConversations(prev => prev.filter(c => c.participantId !== selectedUser._id));

            // Should we unselect user? Maybe stay on empty chat.
            // setSelectedUser(null); 
        } catch (error) {
            console.error("Failed to delete chat", error);
        }
    };


    return (
        <Layout>
            <div className={`chat-container ${selectedUser ? 'mobile-chat-active' : ''}`} style={{ flexDirection: 'column' }}>
                {readOnly && (
                    <div className="admin-chat-banner">
                        <span>Viewing as <strong>{viewTargetUser?.name}</strong> (Read-Only)</span>
                        <button onClick={() => navigate('/admin')}>Exit View</button>
                    </div>
                )}
                <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                    <ChatSidebar
                        conversations={conversations}
                        allUsers={allUsers}
                        onSelectUser={handleSelectUser}
                        selectedUserId={selectedUser?._id}
                        currentUser={readOnly ? viewTargetUser : user}
                        unreadCounts={readOnly ? {} : unreadCounts}
                    />
                    <ChatWindow
                        messages={messages}
                        currentUser={readOnly ? viewTargetUser : user}
                        selectedUser={selectedUser}
                        onSendMessage={handleSendMessage}
                        onEditMessage={handleEditMessage}
                        onDeleteMessage={handleDeleteMessage}
                        onDeleteChat={handleDeleteChat}
                        onBack={() => setSelectedUser(null)}
                        onlineUsers={onlineUsers}
                        readOnly={readOnly}
                    />
                </div>
            </div>
        </Layout>
    );
};

export default Chat;
