import React, { useState, useRef, useEffect } from 'react';

const ChatWindow = ({ messages, currentUser, selectedUser, onSendMessage, onEditMessage, onDeleteMessage, onDeleteChat, onBack, onlineUsers, readOnly }) => {


    const [newMessage, setNewMessage] = useState('');
    const [editingMessageId, setEditingMessageId] = useState(null);
    const [editContent, setEditContent] = useState('');
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);
    const [activeMenuId, setActiveMenuId] = useState(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (activeMenuId && !event.target.closest('.message-actions-menu')) {
                setActiveMenuId(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [activeMenuId]);

    const handleSend = (e) => {
        if (e) e.preventDefault();
        if (newMessage.trim()) {
            onSendMessage(newMessage);
            setNewMessage('');
        }
    };

    const startEdit = (msg) => {
        setEditingMessageId(msg._id);
        setEditContent(msg.content);
        setDeleteConfirmId(null); // Clear any pending deletes
    };

    const submitEdit = (e) => {
        e.preventDefault();
        if (editContent.trim()) {
            onEditMessage(editingMessageId, editContent);
            setEditingMessageId(null);
            setEditContent('');
        }
    };

    const requestDelete = (msgId) => {
        setDeleteConfirmId(msgId);
        setTimeout(() => setDeleteConfirmId(null), 3000); // Auto-cancel after 3s
    };

    const confirmDelete = (msgId) => {
        onDeleteMessage(msgId);
        setDeleteConfirmId(null);
    };

    const handleDeleteChatClick = () => {
        if (window.confirm("Are you sure you want to delete this entire conversation? This cannot be undone.")) {
            onDeleteChat();
        }
    };


    const handleKeyDown = (e, isEdit) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (isEdit) submitEdit(e);
            else handleSend(e);
        }
    };

    if (!selectedUser) {
        return (
            <div className="no-chat-selected">
                <div className="empty-state-icon">
                    <i className="fa-regular fa-comments"></i>
                </div>
                <h2>Start a Conversation</h2>
                <p>Select a contact from the sidebar to begin messaging.</p>
            </div>
        );
    }

    // Helper: Group messages by date
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    const toggleMenu = (e, msgId) => {
        e.stopPropagation();
        setActiveMenuId(activeMenuId === msgId ? null : msgId);
    };

    const renderMessages = () => {
        let lastDate = null;
        return messages.map((msg, index) => {
            const senderId = msg.sender?._id ? msg.sender._id.toString() : msg.sender?.toString();
            const currentId = currentUser?._id?.toString();
            const isMyMessage = senderId === currentId;

            const msgDate = formatDate(msg.createdAt);
            const showDateHeader = msgDate !== lastDate;
            lastDate = msgDate;

            // Determine if menu should drop UP (last 2 messages)
            const isLastItems = index >= messages.length - 2;

            return (
                <React.Fragment key={msg._id || index}>
                    {showDateHeader && (
                        <div className="date-separator">
                            <span>{msgDate}</span>
                        </div>
                    )}
                    <div className={`message-wrapper ${isMyMessage ? 'mine' : 'theirs'}`}>
                        {!isMyMessage && (
                            <div className="message-avatar-small">
                                {selectedUser.name.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div
                            className={`message-bubble ${msg.isEdited ? 'edited' : ''}`}
                        >
                            {editingMessageId === msg._id ? (
                                <form onSubmit={submitEdit} className="edit-form">
                                    <input
                                        className="edit-input"
                                        value={editContent}
                                        onChange={(e) => setEditContent(e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, true)}
                                        autoFocus
                                    />
                                    <div className="edit-actions-buttons">
                                        <button type="submit" className="save-edit-btn" title="Save">
                                            <i className="fa-solid fa-check"></i>
                                        </button>
                                        <button type="button" className="cancel-edit-btn" onClick={() => setEditingMessageId(null)} title="Cancel">
                                            <i className="fa-solid fa-xmark"></i>
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="message-content-inner">
                                    <div className="message-text">
                                        {msg.content}
                                    </div>
                                    {isMyMessage && !readOnly && (
                                        <div className="message-actions-menu">
                                            <button
                                                className={`menu-trigger ${activeMenuId === msg._id ? 'active' : ''}`}
                                                onClick={(e) => toggleMenu(e, msg._id)}
                                                title="Options"
                                            >
                                                <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                                    <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                                                </svg>
                                            </button>
                                            {activeMenuId === msg._id && (
                                                <div className={`actions-dropdown ${isLastItems ? 'drop-up' : ''}`}>
                                                    <button onClick={() => { startEdit(msg); setActiveMenuId(null); }}>
                                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                                                            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                                                        </svg> Edit
                                                    </button>
                                                    <button onClick={() => { requestDelete(msg._id); setActiveMenuId(null); }} className="delete-option">
                                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                        </svg> Delete
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                            <div className="message-meta">
                                <span className="time">
                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {msg.isEdited && <span className="edited-tag">(edited)</span>}
                            </div>

                            {/* Confirmation Modal/Overlay for Delete (Local to message or Global?) 
                                Let's keep the inline checkmark logic but trigger it from menu? 
                                Or simply use the menu as the "first step" and verify.
                                Let's revert to the boolean confirmation for delete but triggered from menu?
                                Actually, standard "Delete" in menu typically asks for confirmation or is instant.
                                Given previous "Confirm" button, let's make the "Delete" in dropdown change to "Confirm?" 
                            */}
                            {deleteConfirmId === msg._id && (
                                <div className="delete-confirm-overlay">
                                    <span>Delete?</span>
                                    <button onClick={() => confirmDelete(msg._id)} className="confirm-yes">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" width="16" height="16"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                    </button>
                                    <button onClick={() => setDeleteConfirmId(null)} className="confirm-no">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </React.Fragment>
            );
        });
    };

    return (
        <div className="chat-window">
            <div className="chat-header">
                <div className="header-info">
                    {/* Back Button for Mobile */}
                    <button className="mobile-back-btn" onClick={onBack}>
                        <i className="fa-solid fa-arrow-left"></i>
                    </button>
                    <div className="header-text-group">
                        <h3>{selectedUser.name}</h3>
                        {onlineUsers && onlineUsers.includes(selectedUser._id) && (
                            <span className="user-status-text">Active Now</span>
                        )}
                    </div>

                </div>
                {!readOnly && (
                    <button className="delete-chat-btn" onClick={handleDeleteChatClick} title="Delete Conversation">
                        <i className="fa-solid fa-trash"></i>
                    </button>
                )}
            </div>


            <div className="messages-container">
                {renderMessages()}
                <div ref={messagesEndRef} />
            </div>

            {!readOnly && (
                <div className="chat-input-area">
                    <div className="input-wrapper">
                        <input
                            type="text"
                            className="chat-input"
                            placeholder="Type a message..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, false)}
                        />
                        <button className="send-btn" onClick={handleSend} disabled={!newMessage.trim()}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                        </button>
                    </div>
                </div>
            )}
            {readOnly && (
                <div style={{ padding: '1rem', textAlign: 'center', backgroundColor: '#f1f5f9', color: '#64748b', fontSize: '0.9rem', borderTop: '1px solid var(--border-color)' }}>
                    Read-Only View
                </div>
            )}
        </div>
    );
};

export default ChatWindow;
