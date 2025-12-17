import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { fetchDocuments, fetchUserDocumentsAdmin, uploadFile, deleteDocument, API_URL } from '../api';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Helper to construct full URL
const getFileUrl = (path) => {
    const filename = path.split(/[/\\]/).pop();
    return `http://localhost:5000/uploads/${filename}`;
};

const Documents = () => {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [documents, setDocuments] = useState([]);
    const [uploading, setUploading] = useState(false);

    // Check for admin view parameters
    const viewTargetUser = location.state?.viewTargetUser;
    const readOnly = location.state?.readOnly;

    useEffect(() => {
        // Redirect if trying to access readOnly view without admin privs (basic safeguard)
        if (readOnly && user?.role !== 'admin') {
            navigate('/dashboard');
        }
        loadDocuments();
    }, [user, readOnly, viewTargetUser]);

    const loadDocuments = async () => {
        try {
            let res;
            if (readOnly && viewTargetUser) {
                res = await fetchUserDocumentsAdmin(viewTargetUser._id);
            } else {
                res = await fetchDocuments();
            }
            setDocuments(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            await uploadFile(formData);
            await loadDocuments();
        } catch (error) {
            alert('Upload failed: ' + (error.response?.data?.message || error.message));
        } finally {
            setUploading(false);
            e.target.value = null; // Reset input
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this file?')) return;
        try {
            await deleteDocument(id);
            setDocuments(documents.filter(d => d._id !== id));
        } catch (error) {
            alert('Delete failed');
        }
    };

    return (
        <Layout>
            <div className="container-fluid p-4">
                {readOnly && viewTargetUser && (
                    <div className="alert alert-info flex-between mb-4 glass-panel" style={{ background: 'linear-gradient(90deg, #e0e7ff 0%, #ebf4ff 100%)', border: '1px solid #c7d2fe', color: '#3730a3' }}>
                        <span>Viewing documents for <strong>{viewTargetUser.name}</strong> (Read-Only)</span>
                        <button className="btn btn-sm btn-outline-primary" onClick={() => navigate('/admin')}>
                            Exit View
                        </button>
                    </div>
                )}

                <header className="flex-between mb-4">
                    <div>
                        <h1 className="h2 mb-1">{readOnly ? 'User Documents' : 'My Documents'}</h1>
                        <p className="text-secondary">
                            {readOnly ? `Browsing files uploaded by ${viewTargetUser?.name}.` : 'Securely store and manage your medical records.'}
                        </p>
                    </div>
                    {!readOnly && (
                        <div>
                            <input
                                type="file"
                                id="file-upload"
                                style={{ display: 'none' }}
                                onChange={handleUpload}
                                disabled={uploading}
                            />
                            <label htmlFor="file-upload" className="btn btn-primary cursor-pointer">
                                {uploading ? (
                                    <><i className="fa-solid fa-spinner fa-spin"></i> Uploading...</>
                                ) : (
                                    <><i className="fa-solid fa-cloud-arrow-up"></i> Upload New File</>
                                )}
                            </label>
                        </div>
                    )}
                </header>

                {documents.length === 0 ? (
                    <div className="empty-state text-center py-5">
                        <div className="icon-circle mb-3 mx-auto" style={{ width: 80, height: 80, background: 'var(--surface-hover)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: 'var(--text-tertiary)' }}>
                            <i className="fa-regular fa-folder-open"></i>
                        </div>
                        <h3 className="h4 text-secondary">No documents found</h3>
                        <p className="text-tertiary">{readOnly ? 'This user has not uploaded any files.' : 'Upload prescriptions, reports, or images.'}</p>
                    </div>
                ) : (
                    <div className="grid-responsive" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
                        {documents.map((doc, index) => (
                            <motion.div
                                key={doc._id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                className="card glass-panel h-100 flex-column"
                                style={{ padding: '1.5rem', position: 'relative' }}
                            >
                                {!readOnly && (
                                    <button
                                        onClick={() => handleDelete(doc._id)}
                                        className="btn-icon delete-btn"
                                        style={{ position: 'absolute', top: '1rem', right: '1rem', color: 'var(--danger-color)', background: '#fee2e2' }}
                                        title="Delete"
                                    >
                                        <i className="fa-solid fa-trash"></i>
                                    </button>
                                )}

                                <div className="file-preview mb-3 flex-center" style={{ height: '120px', background: 'var(--surface-hover)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                                    {doc.mimetype.startsWith('image/') ? (
                                        <img src={getFileUrl(doc.path)} alt={doc.originalName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <i className="fa-regular fa-file-lines" style={{ fontSize: '3rem', color: 'var(--primary-color)' }}></i>
                                    )}
                                </div>

                                <h4 className="h6 text-truncate mb-1" title={doc.originalName}>{doc.originalName}</h4>
                                <p className="text-secondary small mb-3">
                                    {(doc.size / 1024 / 1024).toFixed(2)} MB • {new Date(doc.createdAt).toLocaleDateString()}
                                </p>

                                <a
                                    href={getFileUrl(doc.path)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-outline-primary btn-sm w-100 mt-auto"
                                >
                                    View / Download
                                </a>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default Documents;
