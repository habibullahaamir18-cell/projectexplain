import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import logo from '../assets/logo.png';
// No external CSS file needed if we use inline/global styles effectively, but ensuring consistency.

const Login = () => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const user = await login(identifier, password);
            if (user.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            background: 'var(--bg-color)',
            overflow: 'hidden'
        }}>
            {/* Left Side - Brand / Decoration (Desktop Only) */}
            <div className="login-brand-side desktop-only-flex" style={{
                flex: '1',
                background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%)',
                color: 'white',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '4rem',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Abstract Background Shapes */}
                <div style={{
                    position: 'absolute', top: '-10%', right: '-10%', width: '400px', height: '400px',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)', borderRadius: '50%'
                }} />
                <div style={{
                    position: 'absolute', bottom: '10%', left: '-10%', width: '300px', height: '300px',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)', borderRadius: '50%'
                }} />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ width: '60px', height: '60px', background: 'white', borderRadius: '16px', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <img src={logo} alt="Logo" style={{ width: '100%', objectFit: 'contain' }} />
                        </div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'white', letterSpacing: '-0.03em' }}>
                            MediTrack<span style={{ color: '#67e8f9' }}>Pro</span>
                        </h1>
                    </div>

                    <h2 style={{ fontSize: '3rem', fontWeight: 700, lineHeight: 1.1, marginBottom: '1.5rem', color: 'white' }}>
                        Healthcare <br /> Reimagined.
                    </h2>
                    <p style={{ fontSize: '1.1rem', opacity: 0.9, maxWidth: '400px', lineHeight: 1.6, color: '#e0f2fe' }}>
                        Monitor vitals, track medications, and get AI-powered health insights in one professional dashboard.
                    </p>
                </motion.div>

                <div style={{ marginTop: 'auto', paddingTop: '4rem', opacity: 0.7, fontSize: '0.9rem', color: 'white' }}>
                    © 2025 MediTrack Pro Inc.
                </div>
            </div>

            {/* Right Side - Form */}
            <div style={{
                flex: '1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2rem',
                position: 'relative'
            }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    style={{ width: '100%', maxWidth: '420px' }}
                >
                    <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
                        {/* Mobile Logo Display */}
                        <div className="mobile-only-flex" style={{ justifyContent: 'center', marginBottom: '1.5rem' }}>
                            <div style={{ width: '60px', height: '60px', background: 'var(--primary-light)', borderRadius: '16px', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <img src={logo} alt="Logo" style={{ width: '100%', objectFit: 'contain' }} />
                            </div>
                        </div>

                        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Welcome Back</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Please enter your details to sign in.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label" style={{ marginLeft: '0.25rem' }}>Email or Username</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter your email"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    style={{
                                        height: '50px',
                                        paddingLeft: '1rem',
                                        borderRadius: '12px',
                                        background: 'var(--surface-hover)',
                                        border: '1px solid var(--border-color)',
                                        fontSize: '1rem'
                                    }}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: '2rem' }}>
                            <div className="flex-between">
                                <label className="form-label" style={{ marginLeft: '0.25rem' }}>Password</label>
                                <a href="#" style={{ fontSize: '0.85rem', color: 'var(--primary-color)', fontWeight: 600 }}>Forgot Password?</a>
                            </div>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type="password"
                                    className="form-control"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    style={{
                                        height: '50px',
                                        paddingLeft: '1rem',
                                        borderRadius: '12px',
                                        background: 'var(--surface-hover)',
                                        border: '1px solid var(--border-color)',
                                        fontSize: '1rem'
                                    }}
                                    required
                                />
                            </div>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.01, translateY: -1 }}
                            whileTap={{ scale: 0.99 }}
                            className="btn btn-primary"
                            style={{
                                width: '100%',
                                height: '52px',
                                fontSize: '1rem',
                                borderRadius: '12px',
                                background: 'linear-gradient(to right, var(--primary-color), var(--primary-dark))',
                                boxShadow: '0 10px 20px -5px rgba(29, 78, 216, 0.4)'
                            }}
                            disabled={isLoading}
                        >
                            {isLoading ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Sign In'}
                        </motion.button>
                    </form>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            style={{
                                marginTop: '1.5rem',
                                padding: '1rem',
                                borderRadius: '12px',
                                background: '#fef2f2',
                                border: '1px solid #fecaca',
                                color: '#b91c1c',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                fontSize: '0.9rem'
                            }}
                        >
                            <i className="fa-solid fa-circle-exclamation"></i>
                            {error}
                        </motion.div>
                    )}

                    <div style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Don't have an account? <span style={{ color: 'var(--primary-color)', fontWeight: 600, cursor: 'pointer' }}>Apply for Access</span>
                    </div>
                </motion.div>
            </div>

            <style>{`
                .desktop-only-flex { display: flex; }
                .mobile-only-flex { display: none; }
                
                @media (max-width: 900px) {
                    .desktop-only-flex { display: none; }
                    .mobile-only-flex { display: flex; }
                }
            `}</style>
        </div>
    );
};

export default Login;
