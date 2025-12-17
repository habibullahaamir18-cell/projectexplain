import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { fetchMedications, addMedication, deleteMedication } from '../api';
import { motion, AnimatePresence } from 'framer-motion';

const Medications = () => {
    const [meds, setMeds] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '', dosage: '', frequency: '', time1: '', time2: ''
    });

    useEffect(() => {
        loadMeds();
    }, []);

    const loadMeds = async () => {
        try {
            const { data } = await fetchMedications();
            setMeds(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const times = [];
            if (formData.time1) times.push(formData.time1);
            if (formData.time2) times.push(formData.time2);

            await addMedication({ ...formData, times });
            setIsModalOpen(false);
            setFormData({ name: '', dosage: '', frequency: '', time1: '', time2: '' });
            loadMeds();
        } catch (error) {
            alert('Failed to add medication');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Remove this medication?')) return;
        try {
            await deleteMedication(id);
            setMeds(meds.filter(m => m._id !== id));
        } catch (error) {
            alert('Failed to delete');
        }
    };

    return (
        <Layout>
            <div className="flex-between mb-4">
                <h1>Medication Reminders</h1>
                <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                    <i className="fa-solid fa-plus"></i> Add Medication
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {meds.map((med, i) => (
                    <motion.div
                        key={med._id}
                        className="card glass-panel"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        style={{ borderLeft: '4px solid var(--primary-color)' }}
                    >
                        <div className="flex-between">
                            <h3>{med.name}</h3>
                            <button onClick={() => handleDelete(med._id)} className="btn-icon" style={{ color: 'var(--text-tertiary)' }}>
                                <i className="fa-solid fa-trash hover:text-red-500"></i>
                            </button>
                        </div>
                        <p className="subtitle" style={{ marginBottom: '1rem' }}>{med.dosage} • {med.frequency}</p>

                        <div className="flex-center gap-2" style={{ justifyContent: 'flex-start' }}>
                            {med.times.map((t, idx) => (
                                <span key={idx} style={{
                                    background: 'var(--primary-light)', color: 'var(--primary-color)',
                                    padding: '0.25rem 0.75rem', borderRadius: '99px', fontSize: '0.85rem', fontWeight: 600
                                }}>
                                    <i className="fa-regular fa-clock"></i> {t}
                                </span>
                            ))}
                        </div>
                    </motion.div>
                ))}
            </div>

            {meds.length === 0 && (
                <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-tertiary)' }}>
                    <i className="fa-solid fa-pills" style={{ fontSize: '3rem', marginBottom: '1rem' }}></i>
                    <p>No medications added yet.</p>
                </div>
            )}

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="modal-overlay">
                        <motion.div
                            className="modal-content"
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                        >
                            <span className="close-modal" onClick={() => setIsModalOpen(false)}>&times;</span>
                            <h3 className="modal-title">Add Medication</h3>
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label className="form-label">Medication Name</label>
                                    <input className="form-control" required
                                        value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="e.g. Aspirin"
                                    />
                                </div>
                                <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label className="form-label">Dosage</label>
                                        <input className="form-control" required
                                            value={formData.dosage} onChange={e => setFormData({ ...formData, dosage: e.target.value })}
                                            placeholder="500mg"
                                        />
                                    </div>
                                    <div>
                                        <label className="form-label">Frequency</label>
                                        <input className="form-control" required
                                            value={formData.frequency} onChange={e => setFormData({ ...formData, frequency: e.target.value })}
                                            placeholder="Daily"
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Reminder Times</label>
                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <input type="time" className="form-control"
                                            value={formData.time1} onChange={e => setFormData({ ...formData, time1: e.target.value })}
                                        />
                                        <input type="time" className="form-control"
                                            value={formData.time2} onChange={e => setFormData({ ...formData, time2: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <button className="btn btn-primary w-full">Add Medication</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </Layout>
    );
};

export default Medications;
