import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';

export const login = async (ctx) => {
    const { username, password } = ctx.request.body;

    if (!username || !password) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Username and password are required.' };
        return;
    }

    const user = await User.findOne({
        $or: [{ username: username.toLowerCase() }, { email: username.toLowerCase() }]
    }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
        ctx.status = 401;
        ctx.body = { success: false, message: 'Invalid username or password.' };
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
                role: user.role
            }
        }
    };
};

export const logout = async (ctx) => {
    const user = ctx.state.user;

    // Create audit log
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
            role: user.role,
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
