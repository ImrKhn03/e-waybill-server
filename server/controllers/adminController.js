import User from '../models/User.js';
import Team from '../models/Team.js';
import { sendAccountApprovedEmail } from '../services/emailService.js';

// Get pending (unapproved) users
export const getPendingUsers = async (ctx) => {
    const users = await User.find({
        emailVerified: true,
        isApproved: false
    }).select('-password').sort({ createdAt: -1 });

    ctx.body = {
        success: true,
        data: users
    };
};

// Approve a user
export const approveUser = async (ctx) => {
    const { id } = ctx.params;

    const user = await User.findById(id);
    if (!user) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'User not found' };
        return;
    }

    if (user.isApproved) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'User is already approved' };
        return;
    }

    user.isApproved = true;
    user.isActive = true;
    await user.save({ validateBeforeSave: false });

    // Send account approved email
    try {
        await sendAccountApprovedEmail(user);
    } catch (err) {
        console.error('Account approved email failed:', err.message);
    }

    ctx.body = {
        success: true,
        message: 'User approved successfully'
    };
};

// Reject a user (delete user and their team)
export const rejectUser = async (ctx) => {
    const { id } = ctx.params;

    const user = await User.findById(id);
    if (!user) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'User not found' };
        return;
    }

    // Delete associated team if user is owner
    if (user.team) {
        await Team.findByIdAndDelete(user.team);
    }

    await User.findByIdAndDelete(id);

    ctx.body = {
        success: true,
        message: 'User rejected and deleted'
    };
};
