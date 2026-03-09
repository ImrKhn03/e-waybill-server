import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import User from '../models/User.js';

export const authenticate = async (ctx, next) => {
    try {
        const authHeader = ctx.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            ctx.status = 401;
            ctx.body = { success: false, message: 'Authentication required. Please login.' };
            return;
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(token, config.jwt.secret);

        const user = await User.findById(decoded.id).select('-password');

        if (!user || !user.isActive) {
            ctx.status = 401;
            ctx.body = { success: false, message: 'User not found or inactive.' };
            return;
        }

        ctx.state.user = user;
        await next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            ctx.status = 401;
            ctx.body = { success: false, message: 'Invalid token.' };
            return;
        }
        if (error.name === 'TokenExpiredError') {
            ctx.status = 401;
            ctx.body = { success: false, message: 'Token expired. Please login again.' };
            return;
        }
        throw error;
    }
};

export const authorize = (...roles) => {
    return async (ctx, next) => {
        if (!ctx.state.user) {
            ctx.status = 401;
            ctx.body = { success: false, message: 'Authentication required.' };
            return;
        }

        if (!roles.includes(ctx.state.user.role)) {
            ctx.status = 403;
            ctx.body = { success: false, message: 'Access denied. Insufficient permissions.' };
            return;
        }

        await next();
    };
};
