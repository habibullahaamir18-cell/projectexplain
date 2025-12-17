import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';

const TopBar = ({ setIsMobileOpen }) => {
    const { user } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();

    const getPageTitle = () => {
        const path = location.pathname;
        if (path === '/dashboard') return 'Overview';
        if (path.includes('/chat')) return 'Messages';
        if (path === '/medications') return 'Medications';
        if (path === '/profile') return 'Settings';
        if (path === '/admin') return 'Admin Portal';
        return 'MediTrack Pro';
    };

    return (
        <header className="glass-panel" style={{
            marginBottom: '2rem',
            padding: '1rem 2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: '1rem',
            zIndex: 40,
            margin: '1rem 2rem 2rem 2rem' /* Consistent spacing */
        }}>
            <div className="flex-center gap-4">
                <button
                    className="btn-icon btn-secondary mobile-only"
                    onClick={() => setIsMobileOpen(true)}
                    style={{ display: 'none' }} /* Visible via CSS media query */
                >
                    <i className="fa-solid fa-bars"></i>
                </button>
                <h2 style={{ fontSize: '1.5rem' }}>{getPageTitle()}</h2>
            </div>

            <div className="flex-center gap-4">
                {/* Search - Decorative for now */}
                <div className="search-wrapper desktop-only" style={{ position: 'relative' }}>
                    <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}></i>
                    <input
                        type="text"
                        placeholder="Search..."
                        className="form-control"
                        style={{ paddingLeft: '2.5rem', width: '240px', borderRadius: 'var(--radius-full)' }}
                    />
                </div>

                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="btn-icon btn-secondary"
                    aria-label="Toggle Theme"
                >
                    {theme === 'dark' ?
                        <i className="fa-solid fa-sun text-warning"></i> :
                        <i className="fa-solid fa-moon text-primary"></i>
                    }
                </button>

                {/* Notifications */}
                <button className="btn-icon btn-secondary" style={{ position: 'relative' }}>
                    <i className="fa-regular fa-bell"></i>
                    <span style={{
                        position: 'absolute', top: '0', right: '0',
                        width: '10px', height: '10px',
                        background: 'var(--danger-color)',
                        borderRadius: '50%', border: '2px solid white'
                    }}></span>
                </button>

                {/* User Profile */}
                <div className="flex-center gap-2" style={{ marginLeft: '1rem' }}>
                    <div style={{ textAlign: 'right' }} className="desktop-only">
                        <p style={{ fontWeight: '700', fontSize: '0.9rem' }}>{user?.name}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user?.role}</p>
                    </div>
                    <div style={{
                        width: '42px', height: '42px',
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, var(--primary-color), var(--accent-color))',
                        color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 'bold'
                    }}>
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                </div>
            </div>

            <style>{`
                @media (max-width: 768px) {
                    .desktop-only { display: none !important; }
                    .mobile-only { display: flex !important; margin-right: 1rem; }
                    header {
                        margin: 0 !important;
                        padding: 1rem !important;
                        border-radius: 0 !important;
                        position: relative !important;
                        top: 0 !important;
                    }
                }
            `}</style>
        </header>
    );
};

export default TopBar;
