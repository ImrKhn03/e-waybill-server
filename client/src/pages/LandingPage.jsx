import { Link } from 'react-router-dom';

const LandingPage = () => {
    return (
        <div className="landing-page">
            {/* Navigation */}
            <nav className="landing-nav">
                <div className="landing-nav-brand">
                    <div className="landing-nav-brand-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
                        </svg>
                    </div>
                    <span>Optraze</span>
                </div>
                <div className="landing-nav-links">
                    <a href="#capabilities">Features</a>
                    <a href="#pricing">Pricing</a>
                    <a href="#about">About</a>
                    <Link to="/login" className="landing-nav-login">Login</Link>
                    <Link to="/signup" className="btn btn-primary btn-sm">Get Started</Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="landing-hero">
                <div className="landing-hero-badge">
                    <span className="badge-dot"></span>
                    New: Automated ITC Verification
                </div>
                <h1>
                    Smart GST Billing for <span className="gradient">Businesses</span>
                </h1>
                <p>
                    Streamline your business operations with automated invoice 
                    generation, real-time GST tracking, and seamless vendor 
                    management designed for modern scale.
                </p>
                <div className="landing-hero-actions">
                    <Link to="/signup" className="btn btn-primary btn-lg">Get Started Free →</Link>
                </div>
                <div className="landing-social-proof">
                    <div className="avatar-stack">
                        <div className="avatar-stack-item">RK</div>
                        <div className="avatar-stack-item">AS</div>
                        <div className="avatar-stack-item">PM</div>
                    </div>
                    <span><strong>500+</strong> Businesses joined this month</span>
                </div>
            </section>

            {/* Capabilities */}
            <section className="landing-capabilities" id="capabilities">
                <div className="capabilities-label">CAPABILITIES</div>
                <h2>Tailored for Modern Trade</h2>
                <p>All the specialized tools you need to manage your billing and logistics in one unified platform.</p>
                <div className="capabilities-grid capabilities-grid-4">
                    <div className="capability-card">
                        <div className="capability-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
                            </svg>
                        </div>
                        <h3>Invoice Generation</h3>
                        <p>Generate professional GST-compliant invoices in seconds with automated calculations and templates.</p>
                    </div>
                    <div className="capability-card">
                        <div className="capability-icon icon-blue">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                            </svg>
                        </div>
                        <h3>GST Tax Tracking</h3>
                        <p>All the specialized tools you need to manage your billing and logistics in one unified platform.</p>
                    </div>
                    <div className="capability-card">
                        <div className="capability-icon icon-green">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
                            </svg>
                        </div>
                        <h3>Vendor Management</h3>
                        <p>Maintain comprehensive records of suppliers, transport logs, and credit cycles.</p>
                    </div>
                    <div className="capability-card">
                        <div className="capability-icon icon-teal">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/>
                            </svg>
                        </div>
                        <h3>Export to Excel</h3>
                        <p>All the specialized tools you need to manage your billing and logistics in one unified platform.</p>
                    </div>
                </div>
            </section>

            {/* Testimonial */}
            <section className="landing-testimonial" id="about">
                <div className="testimonial-card">
                    <div className="testimonial-label">SUCCESS STORY</div>
                    <h2>Trusted by Industry Leaders</h2>
                    <div className="testimonial-company">
                        <span className="testimonial-company-name">GLOBAL TRADE</span>
                        <span className="testimonial-company-type">Enterprise Logistics & Distribution</span>
                    </div>
                    <blockquote className="testimonial-quote">
                        "Optraze has transformed how we handle our GST filings and inventory tracking. It's 
                        the most reliable tool for our operations. We reduced manual errors by 94%."
                    </blockquote>
                    <div className="testimonial-author-row">
                        <div className="testimonial-avatar">RK</div>
                        <div>
                            <div className="testimonial-author-name">Rajesh Kumar</div>
                            <div className="testimonial-author-title">Managing Director, GLOBAL TRADE</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="landing-cta">
                <h2>Ready to automate your billing?</h2>
                <p>Join hundreds of traders and manufacturers simplifying their GST compliance today.</p>
                <div className="landing-cta-actions">
                    <Link to="/signup" className="btn btn-primary btn-lg">Start Your Free Trial</Link>
                    <a href="#" className="btn btn-secondary btn-lg">Talk to Sales</a>
                </div>
            </section>

            {/* Footer */}
            <footer className="landing-footer">
                <div className="landing-footer-content">
                    <div className="landing-footer-brand">
                        <div className="landing-nav-brand-icon" style={{ width: 28, height: 28 }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
                            </svg>
                        </div>
                        <span>Optraze</span>
                    </div>
                    <div className="landing-footer-links">
                        <a href="#">Privacy Policy</a>
                        <a href="#">Terms of Service</a>
                        <a href="#">Contact Support</a>
                        <a href="#">Status</a>
                    </div>
                    <div className="landing-footer-copy">
                        © {new Date().getFullYear()} Optraze Inc. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
