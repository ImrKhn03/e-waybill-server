import { BrevoClient } from '@getbrevo/brevo';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../config/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const templatesDir = path.join(__dirname, '../templates');

// Initialize Brevo API
const brevo = new BrevoClient({
    apiKey: config.brevo.apiKey || 'placeholder-key'
});

const sender = {
    name: config.email.fromName,
    email: config.email.fromEmail
};

/**
 * Load an HTML template and replace placeholders
 */
const loadTemplate = (templateName, replacements = {}) => {
    const filePath = path.join(templatesDir, templateName);
    let html = fs.readFileSync(filePath, 'utf-8');
    for (const [key, value] of Object.entries(replacements)) {
        html = html.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }
    return html;
};

/**
 * Send email verification link to user
 */
export const sendVerificationEmail = async (user, token) => {
    const verifyUrl = `${config.appUrl}/verify-email/${token}`;

    const htmlContent = loadTemplate('verificationEmail.html', {
        VERIFY_URL: verifyUrl,
        YEAR: new Date().getFullYear().toString()
    });

    try {
        await brevo.transactionalEmails.sendTransacEmail({
            subject: 'Verify your email address',
            sender: sender,
            to: [{ email: user.email, name: user.username }],
            htmlContent: htmlContent
        });
        console.log(`Verification email sent to ${user.email}`);
    } catch (error) {
        console.error('Failed to send verification email:', error?.body || error.message);
        throw new Error('Failed to send verification email');
    }
};

/**
 * Send approval request to support/admin email
 */
export const sendApprovalRequestEmail = async (user) => {
    const now = new Date();
    const submittedDate = `${now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })} · ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;

    const htmlContent = loadTemplate('approvalRequestEmail.html', {
        companyName: user.companyName || user.username,
        email: user.email,
        date: submittedDate,
        adminUrl: `${config.appUrl}/login`,
        year: now.getFullYear().toString()
    });

    try {
        await brevo.transactionalEmails.sendTransacEmail({
            subject: 'New Account Approval Required',
            sender: sender,
            to: [{ email: config.email.approverMailList, name: 'Optraze Admin' }],
            htmlContent: htmlContent
        });
        console.log(`Approval request email sent to ${config.email.approverMailList}`);
    } catch (error) {
        console.error('Failed to send approval request email:', error?.body || error.message);
    }
};

/**
 * Send account approved notification to user
 */
export const sendAccountApprovedEmail = async (user) => {
    const htmlContent = loadTemplate('accountApprovedEmail.html', {
        USERNAME: user.username,
        LOGIN_URL: `${config.appUrl}/login`,
        YEAR: new Date().getFullYear().toString()
    });

    try {
        await brevo.transactionalEmails.sendTransacEmail({
            subject: 'Your account has been approved!',
            sender: sender,
            to: [{ email: user.email, name: user.username }],
            htmlContent: htmlContent
        });
        console.log(`Account approved email sent to ${user.email}`);
    } catch (error) {
        console.error('Failed to send account approved email:', error?.body || error.message);
    }
};
