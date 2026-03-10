import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';

// Get all users in the team (teamOwner only)
export const getUsers = async (ctx) => {
    const users = await User.find({ team: ctx.state.team })
        .select('-password')
        .sort({ createdAt: -1 });

    ctx.body = {
        success: true,
        data: users
    };
};

// Get user by ID (team scoped)
export const getUserById = async (ctx) => {
    const { id } = ctx.params;

    const user = await User.findOne({ _id: id, team: ctx.state.team }).select('-password');

    if (!user) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'User not found' };
        return;
    }

    ctx.body = {
        success: true,
        data: user
    };
};

// Create (invite) new user to team (teamOwner only)
export const createUser = async (ctx) => {
    const { username, email, password, teamRole } = ctx.request.body;
    const ownerId = ctx.state.user._id;

    if (!username || !email || !password) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Username, email and password are required' };
        return;
    }

    // Check if email already exists globally
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'An account with this email already exists' };
        return;
    }

    const user = await User.create({
        username,
        email,
        password,
        teamRole: teamRole || 'member',
        team: ctx.state.team,
        emailVerified: true,  // Invited users are pre-verified
        isApproved: true,     // Invited users are pre-approved
        isActive: true
    });

    // Audit log
    await AuditLog.create({
        userId: ownerId,
        action: 'CREATE',
        entityType: 'User',
        entityId: user._id,
        description: `Invited user: ${user.username} with role: ${user.teamRole}`
    });

    ctx.status = 201;
    ctx.body = {
        success: true,
        message: 'User invited successfully',
        data: {
            _id: user._id,
            username: user.username,
            email: user.email,
            teamRole: user.teamRole,
            isActive: user.isActive
        }
    };
};

// Update user (teamOwner only, team scoped)
export const updateUser = async (ctx) => {
    const { id } = ctx.params;
    const { username, email, teamRole, isActive, password } = ctx.request.body;
    const ownerId = ctx.state.user._id;

    const user = await User.findOne({ _id: id, team: ctx.state.team });

    if (!user) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'User not found' };
        return;
    }

    // Prevent owner from changing own role
    if (id === ownerId.toString() && teamRole && teamRole !== 'teamOwner') {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Cannot change your own team owner role' };
        return;
    }

    if (username) user.username = username;
    if (email) user.email = email;
    if (teamRole) user.teamRole = teamRole;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (password) user.password = password;

    await user.save();

    // Audit log
    await AuditLog.create({
        userId: ownerId,
        action: 'UPDATE',
        entityType: 'User',
        entityId: user._id,
        description: `Updated user: ${user.username}`
    });

    ctx.body = {
        success: true,
        message: 'User updated successfully',
        data: {
            _id: user._id,
            username: user.username,
            email: user.email,
            teamRole: user.teamRole,
            isActive: user.isActive
        }
    };
};

// Delete user (teamOwner only, team scoped)
export const deleteUser = async (ctx) => {
    const { id } = ctx.params;
    const ownerId = ctx.state.user._id;

    // Prevent self-deletion
    if (id === ownerId.toString()) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Cannot delete your own account' };
        return;
    }

    const user = await User.findOne({ _id: id, team: ctx.state.team });

    if (!user) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'User not found' };
        return;
    }

    const username = user.username;
    await User.findByIdAndDelete(id);

    // Audit log
    await AuditLog.create({
        userId: ownerId,
        action: 'DELETE',
        entityType: 'User',
        entityId: id,
        description: `Deleted user: ${username}`
    });

    ctx.body = {
        success: true,
        message: 'User deleted successfully'
    };
};
