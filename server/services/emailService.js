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
 * Send invite email to a new team member (with credentials)
 */
export const sendInviteEmail = async (user, password, teamName) => {
    const htmlContent = loadTemplate('inviteEmail.html', {
        USERNAME: user.username,
        EMAIL: user.email,
        PASSWORD: password,
        TEAM_NAME: teamName,
        LOGIN_URL: `${config.appUrl}/login`,
        YEAR: new Date().getFullYear().toString()
    });

    try {
        await brevo.transactionalEmails.sendTransacEmail({
            subject: `You've been invited to join ${teamName} on Optraze`,
            sender: sender,
            to: [{ email: user.email, name: user.username }],
            htmlContent: htmlContent
        });
        console.log(`Invite email sent to ${user.email}`);
    } catch (error) {
        console.error('Failed to send invite email:', error?.body || error.message);
        throw new Error('Failed to send invite email');
    }
};

/**
 * Send password reset email to user
 */
export const sendPasswordResetEmail = async (user, token) => {
    const resetUrl = `${config.appUrl}/reset-password/${token}`;

    const htmlContent = loadTemplate('passwordResetEmail.html', {
        RESET_URL: resetUrl,
        USERNAME: user.username,
        YEAR: new Date().getFullYear().toString()
    });

    try {
        await brevo.transactionalEmails.sendTransacEmail({
            subject: 'Reset your password',
            sender: sender,
            to: [{ email: user.email, name: user.username }],
            htmlContent: htmlContent
        });
        console.log(`Password reset email sent to ${user.email}`);
    } catch (error) {
        console.error('Failed to send password reset email:', error?.body || error.message);
        throw new Error('Failed to send password reset email');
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

/**
 * Send signup request approved notification
 */
export const sendSignupApprovedEmail = async (signupRequest) => {
    const htmlContent = loadTemplate('signupApprovedEmail.html', {
        NAME: signupRequest.name,
        LOGIN_URL: `${config.appUrl}/login`,
        YEAR: new Date().getFullYear().toString()
    });

    try {
        await brevo.transactionalEmails.sendTransacEmail({
            subject: 'Your signup request has been approved!',
            sender: sender,
            to: [{ email: signupRequest.email, name: signupRequest.name }],
            htmlContent: htmlContent
        });
        console.log(`Signup approved email sent to ${signupRequest.email}`);
    } catch (error) {
        console.error('Failed to send signup approved email:', error?.body || error.message);
        throw new Error('Failed to send signup approved email');
    }
};

/**
 * Send signup request rejected notification
 */
export const sendSignupRejectedEmail = async (signupRequest, reason) => {
    const reasonBlock = reason
        ? `<div style="background:#FEF2F2;border-left:4px solid #EF4444;padding:16px;border-radius:0 8px 8px 0;margin:0 0 24px;text-align:left;"><p style="font-size:13px;color:#991B1B;font-weight:600;margin:0 0 4px;">Reason:</p><p style="font-size:14px;color:#4a5568;margin:0;">${reason}</p></div>`
        : '';

    const htmlContent = loadTemplate('signupRejectedEmail.html', {
        NAME: signupRequest.name,
        REASON_BLOCK: reasonBlock,
        SUPPORT_EMAIL: config.email.supportEmail,
        YEAR: new Date().getFullYear().toString()
    });

    try {
        await brevo.transactionalEmails.sendTransacEmail({
            subject: 'Update on your signup request',
            sender: sender,
            to: [{ email: signupRequest.email, name: signupRequest.name }],
            htmlContent: htmlContent
        });
        console.log(`Signup rejected email sent to ${signupRequest.email}`);
    } catch (error) {
        console.error('Failed to send signup rejected email:', error?.body || error.message);
        throw new Error('Failed to send signup rejected email');
    }
};

