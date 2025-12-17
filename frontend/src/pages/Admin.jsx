import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Admin = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const formRef = React.useRef(null);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        email: '',
        role: 'user',
        password: ''
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const { data } = await api.get('/users');
            setUsers(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteClick = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/users/${id}`);
                setUsers(users.filter(u => u._id !== id));
            } catch (error) {
                alert('Delete failed');
            }
        }
    };
    const handleEditClick = (u) => {
        setEditingUser(u);
        setFormData({
            name: u.name,
            username: u.username,
            email: u.email,
            role: u.role,
            password: '' // Don't show password
        });
        setShowForm(true);
        setTimeout(() => {
            formRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleAddClick = () => {
        setEditingUser(null);
        setFormData({
            name: '',
            username: '',
            email: '',
            role: 'user',
            password: ''
        });
        setShowForm(true);
        setTimeout(() => {
            formRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    // ... handleDelete, handleSubmit (update setShowModal to setShowForm) ...

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const body = {
                name: formData.name,
                username: formData.username,
                email: formData.email,
                role: formData.role
            };
            if (formData.password) {
                body.password = formData.password;
            }

            if (editingUser) {
                await api.put(`/users/${editingUser._id}`, body);
            } else {
                await api.post('/users', body);
            }
            setShowForm(false);
            fetchUsers();
            // Scroll back top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    };

    return (
        <Layout>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn btn-primary"
                    onClick={handleAddClick}
                >
                    <i className="fa-solid fa-user-plus" style={{ marginRight: '0.5rem' }}></i> Add User
                </motion.button>
            </div>

            <div className="table-container mb-5">
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                    <h3 style={{ margin: 0 }}>User Management</h3>
                </div>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Username</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <motion.tr
                                key={u._id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                            >
                                <td style={{ fontWeight: 500 }}>{u.name}</td>
                                <td>{u.username}</td>
                                <td>{u.email}</td>
                                <td>
                                    <span style={{
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '999px',
                                        fontSize: '0.75rem',
                                        fontWeight: 600,
                                        background: u.role === 'admin' ? '#e0e7ff' : '#ecfdf5',
                                        color: u.role === 'admin' ? '#4338ca' : '#047857',
                                        border: `1px solid ${u.role === 'admin' ? '#c7d2fe' : '#a7f3d0'}`
                                    }}>
                                        {u.role.toUpperCase()}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            className="btn btn-secondary btn-icon"
                                            onClick={() => navigate('/documents', { state: { viewTargetUser: u, readOnly: true } })}
                                            title="View Files"
                                            style={{ backgroundColor: '#8b5cf6', color: 'white', border: 'none' }}
                                        >
                                            <i className="fa-solid fa-folder-open"></i>
                                        </button>
                                        <button
                                            className="btn btn-secondary btn-icon"
                                            onClick={() => navigate('/chat', { state: { viewTargetUser: u, readOnly: true } })}
                                            title="View Chat"
                                            style={{ backgroundColor: '#3b82f6', color: 'white', border: 'none' }}
                                        >
                                            <i className="fa-solid fa-eye"></i>
                                        </button>
                                        <button className="btn btn-secondary btn-icon" onClick={() => handleEditClick(u)} title="Edit">
                                            <i className="fa-solid fa-pen"></i>
                                        </button>
                                        <button className="btn btn-danger btn-icon" onClick={() => handleDeleteClick(u._id)} title="Delete">
                                            <i className="fa-solid fa-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Inline Form Section using Reference */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        ref={formRef}
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className="card glass-panel"
                        style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto 2rem auto', border: '1px solid var(--primary-light)' }}
                    >
                        <div className="flex-between mb-4">
                            <h3 style={{ margin: 0 }}>{editingUser ? 'Edit User' : 'Add New User'}</h3>
                            <button className="btn-icon" onClick={() => setShowForm(false)} title="Cancel">
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div className="form-group">
                                    <label className="form-label">Name</label>
                                    <input type="text" className="form-control" required
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Username</label>
                                    <input type="text" className="form-control" required
                                        value={formData.username}
                                        onChange={e => setFormData({ ...formData, username: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-group mt-3">
                                <label className="form-label">Email</label>
                                <input type="email" className="form-control" required
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1rem' }}>
                                <div className="form-group">
                                    <label className="form-label">Role</label>
                                    <select className="form-control"
                                        value={formData.role}
                                        onChange={e => setFormData({ ...formData, role: e.target.value })}
                                    >
                                        <option value="user">User</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Password</label>
                                    <input type="password" className="form-control" placeholder={editingUser ? "Leave blank to keep current" : "Required for new users"}
                                        value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex-end mt-4 gap-2">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary px-4">
                                    {editingUser ? 'Save Updates' : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </Layout>
    );
};

export default Admin;
