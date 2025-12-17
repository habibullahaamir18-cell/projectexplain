import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = ({ isMobileOpen, setIsMobileOpen }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    let routes = [];

    if (user?.role === 'admin') {
        routes = [
            { path: '/admin', name: 'Admin Panel', icon: 'fa-shield-halved' },
            { path: '/profile', name: 'Settings', icon: 'fa-user-gear' },
        ];
    } else {
        routes = [
            { path: '/dashboard', name: 'Dashboard', icon: 'fa-chart-pie' },
            { path: '/chat', name: 'Messages', icon: 'fa-comment-dots' },
            { path: '/medications', name: 'Medications', icon: 'fa-pills' },
            { path: '/documents', name: 'Documents', icon: 'fa-folder-open' }, // Added back
            { path: '/profile', name: 'Settings', icon: 'fa-user-gear' },
        ];
    }

    const toggleCollapse = () => setCollapsed(!collapsed);

    return (
        <>
            {/* Mobile Overlay */}
            <AnimatePresence>
                {isMobileOpen && (
                    <motion.div
                        className="mobile-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar Container */}
            <motion.div
                className={`sidebar-container ${collapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}
                animate={{ width: collapsed ? 80 : 260 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
                {/* Header / Logo */}
                <div className="sidebar-header">
                    <div className="logo-area">
                        <div className="logo-icon">
                            <i className="fa-solid fa-heart-pulse"></i>
                        </div>
                        {!collapsed && (
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="logo-text"
                            >
                                MediTrack<span className="pro-badge">Pro</span>
                            </motion.span>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="sidebar-nav">
                    {routes.map((route) => (
                        <NavLink
                            key={route.path}
                            to={route.path}
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                            onClick={() => setIsMobileOpen(false)}
                        >
                            {({ isActive }) => (
                                <>
                                    <span className="nav-icon"><i className={`fa-solid ${route.icon}`}></i></span>
                                    {!collapsed && <span className="nav-label">{route.name}</span>}
                                    {isActive && (
                                        <motion.div layoutId="activeNav" className="active-indicator" />
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* Footer / Toggle & Logout */}
                <div className="sidebar-footer">
                    <button onClick={toggleCollapse} className="btn-collapse desktop-only">
                        <i className={`fa-solid fa-chevron-${collapsed ? 'right' : 'left'}`}></i>
                    </button>

                    <button onClick={handleLogout} className="logout-item">
                        <span className="nav-icon"><i className="fa-solid fa-arrow-right-from-bracket"></i></span>
                        {!collapsed && <span className="nav-label">Logout</span>}
                    </button>
                </div>
            </motion.div>
        </>
    );
};

export default Sidebar;
