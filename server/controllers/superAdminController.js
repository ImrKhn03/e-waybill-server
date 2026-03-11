import Team from '../models/Team.js';
import User from '../models/User.js';
import { sendAccountApprovedEmail } from '../services/emailService.js';
import { sendSignupRejectedEmail } from '../services/emailService.js';

// GET /super-admin/teams — list all teams with details
export const getTeams = async (ctx) => {
    const teams = await Team.find()
        .populate('owner', 'username email')
        .sort({ createdAt: -1 })
        .lean();

    // Attach member count to each team
    const teamIds = teams.map(t => t._id);
    const memberCounts = await User.aggregate([
        { $match: { team: { $in: teamIds } } },
        { $group: { _id: '$team', count: { $sum: 1 } } }
    ]);

    const countMap = {};
    memberCounts.forEach(mc => {
        countMap[mc._id.toString()] = mc.count;
    });

    const data = teams.map(team => ({
        id: team._id,
        name: team.name,
        owner: team.owner,
        memberCount: countMap[team._id.toString()] || 0,
        createdAt: team.createdAt,
        updatedAt: team.updatedAt
    }));

    ctx.body = {
        success: true,
        data
    };
};

// GET /super-admin/teams/count — total team count
export const getTeamsCount = async (ctx) => {
    const count = await Team.countDocuments();

    ctx.body = {
        success: true,
        data: { count }
    };
};

// GET /super-admin/signup-requests — list pending/approved/rejected users
export const getSignupRequests = async (ctx) => {
    const { status } = ctx.query;

    const filter = {
        emailVerified: true,
        role: { $ne: 'appAdmin' }  // exclude super admins
    };

    if (status === 'pending') {
        filter.isApproved = false;
        filter.isActive = true;
    } else if (status === 'approved') {
        filter.isApproved = true;
    } else if (status === 'rejected') {
        filter.isActive = false;
        filter.isApproved = false;
    }

    const users = await User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .lean();

    const data = users.map(u => ({
        id: u._id,
        name: u.username,
        email: u.email,
        requestedAt: u.createdAt,
        status: !u.isApproved && u.isActive ? 'pending'
              : u.isApproved ? 'approved'
              : 'rejected',
        team: u.team || null
    }));

    ctx.body = {
        success: true,
        data
    };
};

// POST /super-admin/signup-requests/:id/approve
export const approveSignupRequest = async (ctx) => {
    const { id } = ctx.params;

    const user = await User.findById(id);
    if (!user) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'User not found.' };
        return;
    }

    if (user.isApproved) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'User is already approved.' };
        return;
    }

    user.isApproved = true;
    user.isActive = true;
    await user.save({ validateBeforeSave: false });

    // Send approval email
    try {
        await sendAccountApprovedEmail(user);
    } catch (err) {
        console.error('Account approval email failed:', err.message);
    }

    ctx.body = {
        success: true,
        message: 'User approved successfully.'
    };
};

// POST /super-admin/signup-requests/:id/reject
export const rejectSignupRequest = async (ctx) => {
    const { id } = ctx.params;
    const { reason } = ctx.request.body || {};

    const user = await User.findById(id);
    if (!user) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'User not found.' };
        return;
    }

    if (user.isApproved) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Cannot reject an already approved user.' };
        return;
    }

    user.isActive = false;
    await user.save({ validateBeforeSave: false });

    // Send rejection email
    try {
        await sendSignupRejectedEmail({ name: user.username, email: user.email }, reason);
    } catch (err) {
        console.error('Signup rejection email failed:', err.message);
    }

    ctx.body = {
        success: true,
        message: 'User rejected.'
    };
};
