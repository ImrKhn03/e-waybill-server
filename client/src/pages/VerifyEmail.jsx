import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { authAPI } from '../api';

const VerifyEmail = () => {
    const { token } = useParams();
    const [status, setStatus] = useState('loading'); // loading, success, error
    const [message, setMessage] = useState('');
    const hasVerified = useRef(false);

    useEffect(() => {
        if (hasVerified.current) return;
        hasVerified.current = true;

        const verify = async () => {
            try {
                const response = await authAPI.verifyEmail(token);
                setStatus('success');
                setMessage(response.data.message || 'Email verified successfully!');
            } catch (err) {
                setStatus('error');
                setMessage(err.response?.data?.message || 'Verification failed. The link may be expired.');
            }
        };
        if (token) verify();
    }, [token]);

    return (
        <div className="status-page">
            <div className="status-card">
                {status === 'loading' && (
                    <>
                        <div className="status-icon info">⏳</div>
                        <h1>Verifying your email...</h1>
                        <p>Please wait while we confirm your email address.</p>
                        <div className="spinner" style={{ margin: '0 auto' }}></div>
                    </>
                )}
                {status === 'success' && (
                    <>
                        <div className="status-icon success">✅</div>
                        <h1>Email Verified!</h1>
                        <p>{message}</p>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                            Your account is now pending admin approval. You'll receive an email once approved.
                        </p>
                        <Link to="/login" className="btn btn-primary" style={{ marginTop: '16px' }}>
                            Back to Login
                        </Link>
                    </>
                )}
                {status === 'error' && (
                    <>
                        <div className="status-icon error">❌</div>
                        <h1>Verification Failed</h1>
                        <p>{message}</p>
                        <Link to="/signup" className="btn btn-primary" style={{ marginTop: '16px' }}>
                            Sign Up Again
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default VerifyEmail;
