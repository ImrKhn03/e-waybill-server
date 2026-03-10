import { Link } from 'react-router-dom';

const PendingApproval = () => {
    return (
        <div className="status-page">
            <div className="status-card">
                <div className="status-icon warning">⏳</div>
                <h1>Account Pending Approval</h1>
                <p>
                    Your email has been verified successfully. Your account is now awaiting 
                    admin approval. You'll receive an email notification once your account is activated.
                </p>
                <Link to="/login" className="btn btn-primary" style={{ marginTop: '8px' }}>
                    Back to Login
                </Link>
            </div>
        </div>
    );
};

export default PendingApproval;
