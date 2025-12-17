import React, { useState } from 'react';

const ChatSidebar = ({ conversations, allUsers, onSelectUser, selectedUserId, unreadCounts }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('chats'); // 'chats' or 'contacts'

    // Filter logic
    const filterList = (list) => list.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const displayedUsers = activeTab === 'chats'
        ? filterList(conversations)
        : filterList(allUsers);

    return (
        <div className="chat-sidebar">
            <div className="sidebar-header">
                <h3>Messages</h3>
                <div className="search-box">
                    <i className="fa-solid fa-search search-icon"></i>
                    <input
                        type="text"
                        placeholder={activeTab === 'chats' ? "Search conversations..." : "Search people..."}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="sidebar-tabs">
                <button
                    className={`tab-btn ${activeTab === 'chats' ? 'active' : ''}`}
                    onClick={() => setActiveTab('chats')}
                >
                    <i className="fa-solid fa-clock-rotate-left"></i> Chats
                </button>
                <button
                    className={`tab-btn ${activeTab === 'contacts' ? 'active' : ''}`}
                    onClick={() => setActiveTab('contacts')}
                >
                    <i className="fa-solid fa-users"></i> Contacts
                </button>
            </div>

            <div className="user-list-container">
                <ul className="user-list">
                    {displayedUsers.length === 0 ? (
                        <li className="no-users">
                            {activeTab === 'chats'
                                ? "No active conversations."
                                : "No contacts found."}
                            {activeTab === 'chats' && (
                                <button className="start-chat-btn" onClick={() => setActiveTab('contacts')}>
                                    Start a New Chat
                                </button>
                            )}
                        </li>
                    ) : (
                        displayedUsers.map((user) => {
                            const unread = unreadCounts ? unreadCounts[user._id] : 0;
                            return (
                                <li
                                    key={user._id}
                                    className={`user-item ${selectedUserId === user._id ? 'active' : ''}`}
                                    onClick={() => onSelectUser(user)}
                                >
                                    <div
                                        className="user-avatar"
                                        style={user.headerImage ? { backgroundImage: `url(${user.headerImage})` } : {}}
                                    >
                                        {!user.headerImage && user.name.charAt(0).toUpperCase()}
                                        {/* Optional: Online Indicator */}
                                    </div>
                                    <div className="user-info">
                                        <div className="user-header">
                                            <h4 className="user-name">{user.name}</h4>
                                            {unread > 0 && <span className="unread-badge">{unread}</span>}
                                        </div>
                                        {activeTab === 'chats' && user.lastMessage && (
                                            <div className="last-message-preview">
                                                <p>{user.lastMessage.length > 25 ? user.lastMessage.substring(0, 25) + '...' : user.lastMessage}</p>
                                                <span className="last-message-time">
                                                    {new Date(user.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        )}
                                        {activeTab === 'contacts' && <p className="user-status">Click to messenger</p>}
                                    </div>
                                </li>
                            );
                        })
                    )}
                </ul>
            </div>
        </div>
    );
};

export default ChatSidebar;
