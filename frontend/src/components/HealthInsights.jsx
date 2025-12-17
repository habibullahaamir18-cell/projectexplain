import React from 'react';
import { motion } from 'framer-motion';

const HealthInsights = ({ logs }) => {
    if (!logs || logs.length === 0) return null;

    // Calculate Summary Stats
    const systolic = logs.filter(l => l.bpSystolic).map(l => l.bpSystolic);
    const sugar = logs.filter(l => l.sugarLevel).map(l => l.sugarLevel);

    const avgSys = systolic.length ? (systolic.reduce((a, b) => a + b, 0) / systolic.length) : 0;
    const avgSugar = sugar.length ? (sugar.reduce((a, b) => a + b, 0) / sugar.length) : 0;

    let insights = [];

    // BP Insight
    if (avgSys > 140) {
        insights.push({ type: 'warning', msg: 'Your average Systolic BP is high (>140). Consider consulting your doctor.', icon: 'fa-triangle-exclamation' });
    } else if (avgSys > 0 && avgSys < 120) {
        insights.push({ type: 'success', msg: 'Great job! Your blood pressure is within the healthy range.', icon: 'fa-circle-check' });
    }

    // Sugar Insight
    if (avgSugar > 180) {
        insights.push({ type: 'warning', msg: 'Your average blood sugar is elevated (>180). Monitor your diet.', icon: 'fa-triangle-exclamation' });
    } else if (avgSugar > 0 && avgSugar < 140) {
        insights.push({ type: 'success', msg: 'Your sugar levels are looking stable.', icon: 'fa-circle-check' });
    }

    if (insights.length === 0) return null;

    return (
        <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            {insights.map((insight, idx) => (
                <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + (idx * 0.1) }}
                    className={`card`}
                    style={{
                        background: insight.type === 'warning' ? '#fff7ed' : '#f0fdf4',
                        borderLeft: `5px solid ${insight.type === 'warning' ? '#f97316' : '#22c55e'}`,
                        display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem'
                    }}
                >
                    <div style={{
                        color: insight.type === 'warning' ? '#ea580c' : '#16a34a',
                        fontSize: '1.5rem'
                    }}>
                        <i className={`fa-solid ${insight.icon}`}></i>
                    </div>
                    <div>
                        <h4 style={{ color: insight.type === 'warning' ? '#9a3412' : '#166534', margin: 0 }}>Health Insight</h4>
                        <p style={{ margin: 0, color: insight.type === 'warning' ? '#c2410c' : '#15803d' }}>{insight.msg}</p>
                    </div>
                </motion.div>
            ))}
        </div>
    );
};

export default HealthInsights;
