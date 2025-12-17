import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

const Layout = ({ children }) => {
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    return (
        <div className="app-container">
            <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

            <div className="main-content" style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', padding: 0 }}>
                <TopBar setIsMobileOpen={setIsMobileOpen} />

                <div style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '0 2rem 2rem 2rem',
                    scrollBehavior: 'smooth'
                }}>
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Layout;
