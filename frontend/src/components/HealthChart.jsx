import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

const HealthChart = ({ data }) => {
    // Transform data for chart if needed. Assuming data is array of healthLogs
    // We want to show Sys/Dia and Sugar over time.

    const chartData = [...data].reverse().map(log => ({
        date: new Date(log.date || log.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        systolic: log.bpSystolic ? Number(log.bpSystolic) : 0,
        diastolic: log.bpDiastolic ? Number(log.bpDiastolic) : 0,
        sugar: log.sugarLevel ? Number(log.sugarLevel) : 0
    }));

    if (!data || data.length === 0) {
        return (
            <div className="card" style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p className="text-secondary">No health data available for charts.</p>
            </div>
        );
    }

    return (
        <motion.div
            className="card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
        >
            <div className="flex-between mb-4">
                <h3>Health Trends</h3>
                <div className="flex-center gap-2">
                    <span style={{ fontSize: '0.8rem', color: '#8884d8' }}><i className="fa-solid fa-circle"></i> BP</span>
                    <span style={{ fontSize: '0.8rem', color: '#82ca9d' }}><i className="fa-solid fa-circle"></i> Sugar</span>
                </div>
            </div>

            <div style={{ height: '300px', width: '100%', minWidth: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorBp" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorSugar" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#82ca9d" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                        <XAxis dataKey="date" stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip
                            contentStyle={{ backgroundColor: 'var(--surface-color)', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                            labelStyle={{ color: 'var(--text-secondary)' }}
                        />
                        <Area type="monotone" dataKey="systolic" stroke="#8884d8" fillOpacity={1} fill="url(#colorBp)" name="Systolic" />
                        <Area type="monotone" dataKey="sugar" stroke="#82ca9d" fillOpacity={1} fill="url(#colorSugar)" name="Sugar Level" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </motion.div>
    );
};

export default HealthChart;
