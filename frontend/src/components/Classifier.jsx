import React, { useState, useEffect } from 'react';
import { classify, getLabels, submitFeedback, retrain } from '../api';

const Classifier = () => {
    const [text, setText] = useState('');
    const [url, setUrl] = useState('');
    const [result, setResult] = useState(null);
    const [labels, setLabels] = useState([]);
    const [feedbackLabel, setFeedbackLabel] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchLabels = async () => {
            try {
                const data = await getLabels();
                setLabels(data);
            } catch (err) {
                console.error('Failed to fetch labels', err);
            }
        };
        fetchLabels();
    }, []);

    const handleClassify = async () => {
        setLoading(true);
        setMessage('');
        setResult(null);
        try {
            const data = await classify(text || null, url || null);
            setResult(data);
        } catch (err) {
            setMessage('Classification failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleFeedback = async () => {
        if (!result || !feedbackLabel) return;
        try {
            await submitFeedback(result.id, feedbackLabel);
            setMessage('Feedback submitted!');
        } catch (err) {
            setMessage('Failed to submit feedback.');
        }
    };

    const handleRetrain = async () => {
        try {
            await retrain();
            setMessage('Retraining started in background.');
        } catch (err) {
            setMessage('Failed to start retraining.');
        }
    };

    return (
        <div className="classifier-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ margin: 0 }}>News Classifier</h2>
                <button onClick={handleRetrain} className="btn-secondary" style={{ fontSize: '0.9rem' }}>
                    🔄 Retrain Model
                </button>
            </div>

            <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                    <textarea
                        className="input-field"
                        placeholder="Paste news article text here..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        rows={6}
                        style={{ resize: 'vertical', minHeight: '150px' }}
                    />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)' }}>
                    <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }}></div>
                    <span>OR</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }}></div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <input
                        type="url"
                        className="input-field"
                        placeholder="Paste news article URL..."
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        style={{ flex: 1 }}
                    />
                    <button
                        onClick={handleClassify}
                        disabled={loading}
                        className="btn-primary"
                        style={{ minWidth: '120px' }}
                    >
                        {loading ? 'Analyzing...' : 'Classify'}
                    </button>
                </div>
            </div>

            {message && (
                <div style={{
                    marginTop: '1.5rem',
                    padding: '1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: message.includes('failed') ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                    color: message.includes('failed') ? 'var(--error)' : 'var(--success)',
                    border: `1px solid ${message.includes('failed') ? 'var(--error)' : 'var(--success)'}`
                }}>
                    {message}
                </div>
            )}

            {result && (
                <div className="results animate-fade-in" style={{ marginTop: '3rem' }}>
                    <div style={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        borderRadius: 'var(--radius-md)',
                        padding: '2rem',
                        border: '1px solid var(--glass-border)'
                    }}>
                        <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Top Prediction</h3>
                            <div style={{
                                fontSize: '3rem',
                                fontWeight: '700',
                                background: 'linear-gradient(to right, var(--primary), var(--secondary))',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                marginBottom: '0.5rem'
                            }}>
                                {result.top_label}
                            </div>
                            <div style={{ fontSize: '1.2rem', color: 'var(--text-main)' }}>
                                {(result.top_score * 100).toFixed(1)}% Confidence
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <h4 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Analysis Breakdown</h4>
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                {result.all_labels.map((l) => (
                                    <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <span style={{ width: '100px', fontSize: '0.9rem' }}>{l.label}</span>
                                        <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                                            <div style={{
                                                width: `${l.score * 100}%`,
                                                height: '100%',
                                                background: l.label === result.top_label ? 'var(--primary)' : 'var(--text-muted)',
                                                borderRadius: '4px'
                                            }}></div>
                                        </div>
                                        <span style={{ width: '50px', textAlign: 'right', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                            {(l.score * 100).toFixed(0)}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div style={{
                            padding: '1.5rem',
                            background: 'rgba(0,0,0,0.2)',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.9rem',
                            color: 'var(--text-muted)',
                            fontStyle: 'italic'
                        }}>
                            "{result.preview}..."
                        </div>
                    </div>

                    <div className="feedback-section" style={{ marginTop: '2rem', textAlign: 'center' }}>
                        <h4 style={{ marginBottom: '1rem' }}>Help us improve</h4>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', alignItems: 'center' }}>
                            <select
                                value={feedbackLabel}
                                onChange={(e) => setFeedbackLabel(e.target.value)}
                                className="input-field"
                                style={{ width: 'auto', minWidth: '200px' }}
                            >
                                <option value="">Select correct label</option>
                                {labels.map((l) => (
                                    <option key={l} value={l}>
                                        {l}
                                    </option>
                                ))}
                            </select>
                            <button onClick={handleFeedback} className="btn-secondary">Submit Feedback</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Classifier;
