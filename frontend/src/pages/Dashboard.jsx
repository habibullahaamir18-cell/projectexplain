import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';
import { motion, AnimatePresence } from 'framer-motion';
import HealthChart from '../components/HealthChart';
import HealthInsights from '../components/HealthInsights';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({ bp: {}, sugar: {} });
    const [history, setHistory] = useState([]);
    const [showLogForm, setShowLogForm] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [entryType, setEntryType] = useState('both');
    const logFormRef = React.useRef(null);

    // Form States
    const [formData, setFormData] = useState({
        bpSystolic: '',
        bpDiastolic: '',
        sugarLevel: '',
        readingTime: '',
        date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        fetchLatest();
        fetchHistory();

        // Set default time
        const now = new Date();
        const timeString = now.toTimeString().split(' ')[0].substring(0, 5);
        setFormData(prev => ({ ...prev, readingTime: timeString }));
    }, []);

    const fetchLatest = async () => {
        try {
            const { data } = await api.get('/health/latest');
            setStats(data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchHistory = async () => {
        try {
            const { data } = await api.get('/health');
            setHistory(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleLogSubmit = async (e) => {
        e.preventDefault();
        try {
            const body = {
                type: entryType,
                readingTime: formData.readingTime,
                date: formData.date
            };

            if (entryType !== 'sugar') {
                body.bpSystolic = formData.bpSystolic;
                body.bpDiastolic = formData.bpDiastolic;
            }
            if (entryType !== 'bp') {
                body.sugarLevel = formData.sugarLevel;
            }

            await api.post('/health', body);
            setShowLogForm(false);
            fetchLatest();
            fetchHistory();
            window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll back up
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    };



    const handleDataEntryClick = () => {
        setShowLogForm(true);
        setTimeout(() => {
            logFormRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const getTimeSlot = (timeStr) => {
        if (!timeStr) return 'Daytime';
        const hour = parseInt(timeStr.split(':')[0]);
        if (hour >= 4 && hour < 12) return 'Morning';
        if (hour >= 12 && hour < 18) return 'Daytime';
        return 'Night';
    };

    const renderDailyTable = () => {
        const todayStr = new Date().toLocaleDateString();
        const todaysLogs = history.filter(log => new Date(log.date).toLocaleDateString() === todayStr);

        if (todaysLogs.length === 0) {
            return <tr><td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-tertiary)' }}>No entries for today</td></tr>;
        }

        const groups = {};
        todaysLogs.forEach(log => {
            const dateObj = new Date(log.date);
            const dateStr = dateObj.toLocaleDateString();
            if (!groups[dateStr]) {
                groups[dateStr] = { date: dateStr, rawDate: dateObj, Morning: [], Daytime: [], Night: [] };
            }
            const slot = getTimeSlot(log.readingTime);
            groups[dateStr][slot].push(log);
        });

        const sortedGroups = Object.values(groups).sort((a, b) => b.rawDate - a.rawDate);

        return sortedGroups.map((group, idx) => (
            <motion.tr
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
            >
                <td style={{ fontWeight: 600 }}>{group.date}</td>
                <td>{renderSlot(group.Morning)}</td>
                <td>{renderSlot(group.Daytime)}</td>
                <td>{renderSlot(group.Night)}</td>
            </motion.tr>
        ));
    };

    const renderSlot = (slotLogs) => {
        if (slotLogs.length === 0) return <span style={{ color: '#e2e8f0' }}>—</span>;
        return slotLogs.map((log, idx) => (
            <div key={idx} className={`reading-pill ${log.type === 'sugar' ? 'sugar' : 'bp'}`}>
                {formatReading(log)}
            </div>
        ));
    };

    const formatReading = (log) => {
        return (
            <>
                {(log.type === 'bp' || log.type === 'both') && log.bpSystolic && (
                    <div className="reading-val" style={{ color: '#3b82f6' }}>BP: {log.bpSystolic}/{log.bpDiastolic}</div>
                )}
                {(log.type === 'sugar' || log.type === 'both') && log.sugarLevel && (
                    <div className="reading-val" style={{ color: '#8b5cf6' }}>Sugar: {log.sugarLevel}</div>
                )}
                <div className="reading-time">at {log.readingTime}</div>
            </>
        );
    };

    return (
        <Layout>
            <div className="dashboard-actions">
                <button className="btn btn-secondary" onClick={() => { fetchHistory(); setShowHistoryModal(true); }}>
                    <i className="fa-solid fa-clock-rotate-left"></i> History
                </button>
                <button className="btn btn-primary" onClick={handleDataEntryClick}>
                    <i className="fa-solid fa-plus"></i> Add Entry
                </button>
            </div>

            {/* ... stats grid ... */}
            <div className="stats-grid">
                <div className="card stat-card stat-bp">
                    <div className="stat-icon"><i className="fa-solid fa-heart-pulse"></i></div>
                    <div className="stat-info">
                        <div className="stat-label">Blood Pressure <span className="live-badge">LIVE</span></div>
                        <div className="stat-value">{stats.bp?.bpSystolic ? `${stats.bp.bpSystolic}/${stats.bp.bpDiastolic}` : '--/--'}</div>
                        <div className="stat-meta"><i className="fa-regular fa-clock"></i>{stats.bp?.date ? `${new Date(stats.bp.date).toLocaleDateString()} ${stats.bp.readingTime}` : 'No data'}</div>
                    </div>
                </div>
                <div className="card stat-card stat-sugar">
                    <div className="stat-icon"><i className="fa-solid fa-droplet"></i></div>
                    <div className="stat-info">
                        <div className="stat-label">Sugar Level <span className="live-badge">LIVE</span></div>
                        <div className="stat-value">{stats.sugar?.sugarLevel ? `${stats.sugar.sugarLevel} mg/dL` : '--'}</div>
                        <div className="stat-meta"><i className="fa-regular fa-clock"></i>{stats.sugar?.date ? `${new Date(stats.sugar.date).toLocaleDateString()} ${stats.sugar.readingTime}` : 'No data'}</div>
                    </div>
                </div>
            </div>

            <HealthInsights logs={history} />

            <div className="mt-4 mb-4">
                <HealthChart data={history} />
            </div>

            <div className="table-container mb-5">
                <div className="table-header"><h3>Today's Health Log</h3></div>
                <table className="custom-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Morning <small style={{ fontWeight: 'normal', opacity: 0.7 }}>(4am - 12pm)</small></th>
                            <th>Daytime <small style={{ fontWeight: 'normal', opacity: 0.7 }}>(12pm - 6pm)</small></th>
                            <th>Night <small style={{ fontWeight: 'normal', opacity: 0.7 }}>(6pm - 4am)</small></th>
                        </tr>
                    </thead>
                    <tbody>{renderDailyTable()}</tbody>
                </table>
            </div>

            {/* Inline Add Entry Form */}
            <AnimatePresence>
                {showLogForm && (
                    <motion.div
                        ref={logFormRef}
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className="card glass-panel"
                        style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto 2rem auto', border: '1px solid var(--primary-light)' }}
                    >
                        <div className="flex-between mb-4">
                            <h3 style={{ margin: 0 }}>New Health Entry</h3>
                            <button className="btn-icon" onClick={() => setShowLogForm(false)}>
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>

                        <form onSubmit={handleLogSubmit}>
                            <div className="form-group">
                                <label className="form-label">Entry Type</label>
                                <select className="form-control" value={entryType} onChange={(e) => setEntryType(e.target.value)}>
                                    <option value="both">Both BP & Sugar</option>
                                    <option value="bp">Blood Pressure Only</option>
                                    <option value="sugar">Sugar Level Only</option>
                                </select>
                            </div>

                            {(entryType === 'both' || entryType === 'bp') && (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="form-group">
                                        <label className="form-label">Systolic (Upper)</label>
                                        <input type="number" className="form-control" placeholder="120" value={formData.bpSystolic} onChange={e => setFormData({ ...formData, bpSystolic: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Diastolic (Lower)</label>
                                        <input type="number" className="form-control" placeholder="80" value={formData.bpDiastolic} onChange={e => setFormData({ ...formData, bpDiastolic: e.target.value })} />
                                    </div>
                                </div>
                            )}

                            {(entryType === 'both' || entryType === 'sugar') && (
                                <div className="form-group">
                                    <label className="form-label">Sugar Level (mg/dL)</label>
                                    <input type="number" className="form-control" placeholder="100" value={formData.sugarLevel} onChange={e => setFormData({ ...formData, sugarLevel: e.target.value })} />
                                </div>
                            )}

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                                <div className="form-group">
                                    <label className="form-label">Time</label>
                                    <input type="time" className="form-control" required value={formData.readingTime} onChange={e => setFormData({ ...formData, readingTime: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Date</label>
                                    <input type="date" className="form-control" required value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                                </div>
                            </div>

                            <div className="flex-end mt-4 gap-2">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowLogForm(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary px-4">Save Entry</button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* History Modal (Keep as Modal / Optional: Convert too?) User only asked for Add Entry */}
            <AnimatePresence>
                {showHistoryModal && (
                    <div className="modal-overlay">
                        <motion.div
                            className="modal-content"
                            style={{ maxWidth: '800px' }}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                        >
                            <span className="close-modal" onClick={() => setShowHistoryModal(false)}>&times;</span>
                            <h3 className="modal-title">History Log</h3>
                            <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                                <table className="custom-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>Type</th>
                                            <th>Reading</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {history.length === 0 ? (
                                            <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>No entries found</td></tr>
                                        ) : (
                                            history.map((log, idx) => {
                                                let reading = '';
                                                if (log.type === 'bp') reading = `BP: ${log.bpSystolic}/${log.bpDiastolic}`;
                                                else if (log.type === 'sugar') reading = `Sugar: ${log.sugarLevel}`;
                                                else reading = `BP: ${log.bpSystolic}/${log.bpDiastolic}, Sugar: ${log.sugarLevel}`;

                                                return (
                                                    <tr key={idx}>
                                                        <td>{new Date(log.date).toLocaleDateString()}</td>
                                                        <td style={{ color: 'var(--text-secondary)' }}>{log.readingTime}</td>
                                                        <td style={{ textTransform: 'capitalize' }}>
                                                            <span className={`reading-pill ${log.type === 'sugar' ? 'sugar' : 'bp'}`} style={{ flexDirection: 'row', display: 'inline-block', padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>
                                                                {log.type}
                                                            </span>
                                                        </td>
                                                        <td style={{ fontWeight: 500 }}>{reading}</td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </Layout>
    );

};

export default Dashboard;
