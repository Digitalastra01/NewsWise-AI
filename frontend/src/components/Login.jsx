import React, { useState } from 'react';
import { login, register } from '../api';

const Login = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isRegister, setIsRegister] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (isRegister) {
                await register(email, password);
            } else {
                await login(email, password);
            }
            onLogin();
        } catch (err) {
            setError('Authentication failed. Please check your credentials.');
        }
    };

    return (
        <div className="login-container" style={{ textAlign: 'center' }}>
            <h2 style={{ marginBottom: '2rem', fontSize: '2rem' }}>
                {isRegister ? 'Create Account' : 'Welcome Back'}
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ textAlign: 'left' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Email Address</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="input-field"
                        placeholder="you@example.com"
                    />
                </div>
                <div style={{ textAlign: 'left' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="input-field"
                        placeholder="••••••••"
                    />
                </div>

                {error && <p style={{ color: 'var(--error)', fontSize: '0.9rem', marginTop: '0.5rem' }}>{error}</p>}

                <button type="submit" className="btn-primary" style={{ marginTop: '1rem', width: '100%' }}>
                    {isRegister ? 'Sign Up' : 'Sign In'}
                </button>
            </form>

            <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--glass-border)' }}>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    {isRegister ? 'Already have an account?' : "Don't have an account yet?"}
                </p>
                <button
                    onClick={() => setIsRegister(!isRegister)}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--primary)',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        fontSize: '1rem'
                    }}
                >
                    {isRegister ? 'Login here' : 'Create an account'}
                </button>
            </div>
        </div>
    );
};

export default Login;
