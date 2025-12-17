import React, { useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import api from '../api';

const Profile = () => {
    const { user } = useAuth();
    const { theme, toggleTheme } = useTheme();

    // Passwords
    const [passData, setPassData] = useState({ current: '', newPass: '', confirm: '' });

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        if (passData.newPass !== passData.confirm) return alert("New passwords don't match");
        try {
            await api.put('/users/profile/password', {
                currentPassword: passData.current,
                newPassword: passData.newPass
            });
            alert('Password updated successfully');
            setPassData({ current: '', newPass: '', confirm: '' });
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to update password');
        }
    };

    const handleExport = async () => {
        try {
            const response = await api.exportHealthData();
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            // Get filename from header or default
            const contentDisposition = response.headers['content-disposition'];
            let fileName = 'meditrack_data.csv';
            if (contentDisposition) {
                const fileNameMatch = contentDisposition.match(/filename="?(.+)"?/);
                if (fileNameMatch.length === 2)
                    fileName = fileNameMatch[1];
            }
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Export failed", error);
            alert("Failed to download data");
        }
    };

    return (
        <Layout>
            <motion.div
                className="card glass-panel"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ maxWidth: '800px', margin: '0 auto' }}
            >
                <div className="flex-center" style={{ flexDirection: 'column', padding: '2rem 0', borderBottom: '1px solid var(--border-color)' }}>
                    <div style={{
                        width: '100px', height: '100px',
                        borderRadius: '24px',
                        background: 'linear-gradient(135deg, var(--primary-color), var(--accent-color))',
                        color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem',
                        boxShadow: 'var(--shadow-lg)'
                    }}>
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <h2>{user?.name}</h2>
                    <p className="text-secondary">@{user?.username}</p>
                    <span style={{
                        background: 'var(--primary-light)', color: 'var(--primary-color)',
                        padding: '0.25rem 0.75rem', borderRadius: 'full', fontSize: '0.85rem', marginTop: '0.5rem'
                    }}>
                        {user?.role} Account
                    </span>
                </div>

                <div style={{ padding: '2rem' }}>
                    <h3 className="mb-4">App Settings</h3>

                    <div className="flex-between" style={{ padding: '1rem', background: 'var(--surface-hover)', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
                        <div>
                            <h4 style={{ fontSize: '1rem' }}>Dark Mode</h4>
                            <p className="text-secondary" style={{ fontSize: '0.85rem' }}>Switch between light and dark themes</p>
                        </div>
                        <button onClick={toggleTheme} className="btn-icon" style={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)' }}>
                            {theme === 'dark' ? <i className="fa-solid fa-sun text-warning"></i> : <i className="fa-solid fa-moon text-primary"></i>}
                        </button>
                    </div>

                    {/* Security Section - Admin Only */}
                    {user?.role === 'admin' && (
                        <>
                            <h3 className="mb-4">Security</h3>
                            <form onSubmit={handlePasswordUpdate}>
                                <div className="form-group">
                                    <label className="form-label">Current Password</label>
                                    <input type="password" className="form-control" required
                                        value={passData.current} onChange={e => setPassData({ ...passData, current: e.target.value })}
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="form-group">
                                        <label className="form-label">New Password</label>
                                        <input type="password" className="form-control" required
                                            value={passData.newPass} onChange={e => setPassData({ ...passData, newPass: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Confirm New Password</label>
                                        <input type="password" className="form-control" required
                                            value={passData.confirm} onChange={e => setPassData({ ...passData, confirm: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <button className="btn btn-primary">Update Password</button>
                                </div>
                            </form>
                            <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--border-color)' }}></div>
                        </>
                    )}
                    <h3 className="mb-4">Data Management</h3>
                    <p className="subtitle mb-4">Export all your health data as a CSV file.</p>
                    <button className="btn btn-secondary" onClick={handleExport}>
                        <i className="fa-solid fa-download"></i> Download My Data
                    </button>
                </div>
            </motion.div>
        </Layout>
    );
};

export default Profile;
