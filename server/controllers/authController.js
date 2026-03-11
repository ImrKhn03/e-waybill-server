import User from '../models/User.js';
import Team from '../models/Team.js';
import AuditLog from '../models/AuditLog.js';
import crypto from 'crypto';
import { sendVerificationEmail, sendApprovalRequestEmail, sendPasswordResetEmail } from '../services/emailService.js';

export const signup = async (ctx) => {
    const { username, email, password, companyName } = ctx.request.body;

    if (!username || !email || !password) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Username, email and password are required.' };
        return;
    }

    if (password.length < 6) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Password must be at least 6 characters.' };
        return;
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'An account with this email already exists.' };
        return;
    }

    // Create user first (without team, to get user _id)
    const user = new User({
        username,
        email,
        password,
        teamRole: 'teamOwner',
        emailVerified: false,
        isApproved: false
    });

    // Generate verification token
    const verificationToken = user.generateVerificationToken();
    await user.save();

    // Create team and associate
    const team = await Team.create({
        name: companyName || username,
        owner: user._id
    });

    user.team = team._id;
    await user.save({ validateBeforeSave: false });

    // Send verification email
    try {
        await sendVerificationEmail(user, verificationToken);
    } catch (err) {
        console.error('Verification email failed:', err.message);
    }

    ctx.status = 201;
    ctx.body = {
        success: true,
        message: 'Account created successfully. Please check your email to verify your account.'
    };
};

export const verifyEmail = async (ctx) => {
    const { token } = ctx.params;

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpires: { $gt: Date.now() }
    });

    if (!user) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Invalid or expired verification token.' };
        return;
    }

    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save({ validateBeforeSave: false });

    // Send approval request to support
    try {
        await sendApprovalRequestEmail(user);
    } catch (err) {
        console.error('Approval request email failed:', err.message);
    }

    ctx.body = {
        success: true,
        message: 'Email verified successfully. Your account is pending admin approval.'
    };
};

export const login = async (ctx) => {
    const { email, password } = ctx.request.body;

    if (!email || !password) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Email and password are required.' };
        return;
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
        ctx.status = 401;
        ctx.body = { success: false, message: 'Invalid email or password.' };
        return;
    }

    if (!user.emailVerified) {
        ctx.status = 403;
        ctx.body = {
            success: false,
            message: 'Please verify your email address first.',
            code: 'EMAIL_NOT_VERIFIED'
        };
        return;
    }

    if (!user.isApproved) {
        ctx.status = 403;
        ctx.body = {
            success: false,
            message: 'Your account is pending admin approval.',
            code: 'NOT_APPROVED'
        };
        return;
    }

    if (!user.isActive) {
        ctx.status = 401;
        ctx.body = { success: false, message: 'Account is deactivated. Contact admin.' };
        return;
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    // Generate token
    const token = user.generateToken();

    // Create audit log
    await AuditLog.create({
        userId: user._id,
        action: 'LOGIN',
        entityType: 'Session',
        description: `User ${user.username} logged in`,
        ipAddress: ctx.ip
    });

    ctx.body = {
        success: true,
        message: 'Login successful',
        data: {
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                teamRole: user.teamRole,
                role: user.role,
                team: user.team,
                emailVerified: user.emailVerified,
                isApproved: user.isApproved
            }
        }
    };
};

export const logout = async (ctx) => {
    const user = ctx.state.user;

    await AuditLog.create({
        userId: user._id,
        action: 'LOGOUT',
        entityType: 'Session',
        description: `User ${user.username} logged out`,
        ipAddress: ctx.ip
    });

    ctx.body = {
        success: true,
        message: 'Logout successful'
    };
};

export const getMe = async (ctx) => {
    const user = ctx.state.user;

    ctx.body = {
        success: true,
        data: {
            id: user._id,
            username: user.username,
            email: user.email,
            teamRole: user.teamRole,
            role: user.role,
            team: user.team,
            emailVerified: user.emailVerified,
            isApproved: user.isApproved,
            lastLogin: user.lastLogin
        }
    };
};

export const changePassword = async (ctx) => {
    const { currentPassword, newPassword } = ctx.request.body;
    const userId = ctx.state.user._id;

    if (!currentPassword || !newPassword) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Current and new password are required.' };
        return;
    }

    if (newPassword.length < 6) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'New password must be at least 6 characters.' };
        return;
    }

    const user = await User.findById(userId).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
        ctx.status = 401;
        ctx.body = { success: false, message: 'Current password is incorrect.' };
        return;
    }

    user.password = newPassword;
    await user.save();

    ctx.body = {
        success: true,
        message: 'Password changed successfully'
    };
};

export const forgotPassword = async (ctx) => {
    const { email } = ctx.request.body;

    if (!email) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Email is required.' };
        return;
    }

    // Generic response to avoid revealing whether an email exists
    const genericResponse = () => {
        ctx.body = {
            success: true,
            message: 'If an account with that email exists, a password reset link has been sent.'
        };
    };

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return genericResponse();

    // Generate and save reset token
    const resetToken = user.generatePasswordResetToken();
    await user.save({ validateBeforeSave: false });

    // Send reset email — roll back token if email fails
    try {
        await sendPasswordResetEmail(user, resetToken);
    } catch (err) {
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save({ validateBeforeSave: false });
        ctx.status = 500;
        ctx.body = { success: false, message: 'Failed to send reset email. Please try again later.' };
        return;
    }

    genericResponse();
};

export const resetPassword = async (ctx) => {
    const { token } = ctx.params;
    const { newPassword } = ctx.request.body;

    if (!newPassword) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'New password is required.' };
        return;
    }

    if (newPassword.length < 6) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Password must be at least 6 characters.' };
        return;
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Invalid or expired reset token.' };
        return;
    }

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    ctx.body = {
        success: true,
        message: 'Password reset successful. You can now log in with your new password.'
    };
};
