import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';

// Get all users (admin only)
export const getUsers = async (ctx) => {
    const users = await User.find()
        .select('-password')
        .sort({ createdAt: -1 });

    ctx.body = {
        success: true,
        data: users
    };
};

// Get user by ID (admin only)
export const getUserById = async (ctx) => {
    const { id } = ctx.params;

    const user = await User.findById(id).select('-password');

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

// Create new user (admin only)
export const createUser = async (ctx) => {
    const { username, email, password, role } = ctx.request.body;
    const adminId = ctx.state.user._id;

    // Validate input
    if (!username || !email || !password) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Username, email and password are required' };
        return;
    }

    // Check if user already exists
    const existingUser = await User.findOne({
        $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }]
    });

    if (existingUser) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Username or email already exists' };
        return;
    }

    const user = await User.create({
        username,
        email,
        password,
        role: role || 'staff',
        isActive: true
    });

    // Audit log
    await AuditLog.create({
        userId: adminId,
        action: 'CREATE',
        entityType: 'User',
        entityId: user._id,
        description: `Created user: ${user.username} with role: ${user.role}`
    });

    ctx.status = 201;
    ctx.body = {
        success: true,
        message: 'User created successfully',
        data: {
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            isActive: user.isActive
        }
    };
};

// Update user (admin only)
export const updateUser = async (ctx) => {
    const { id } = ctx.params;
    const { username, email, role, isActive, password } = ctx.request.body;
    const adminId = ctx.state.user._id;

    const user = await User.findById(id);

    if (!user) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'User not found' };
        return;
    }

    // Prevent self-demotion from admin
    if (id === adminId.toString() && role && role !== 'admin') {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Cannot change your own admin role' };
        return;
    }

    // Update fields
    if (username) user.username = username;
    if (email) user.email = email;
    if (role) user.role = role;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (password) user.password = password;

    await user.save();

    // Audit log
    await AuditLog.create({
        userId: adminId,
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
            role: user.role,
            isActive: user.isActive
        }
    };
};

// Delete user (admin only)
export const deleteUser = async (ctx) => {
    const { id } = ctx.params;
    const adminId = ctx.state.user._id;

    // Prevent self-deletion
    if (id === adminId.toString()) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Cannot delete your own account' };
        return;
    }

    const user = await User.findById(id);

    if (!user) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'User not found' };
        return;
    }

    const username = user.username;
    await User.findByIdAndDelete(id);

    // Audit log
    await AuditLog.create({
        userId: adminId,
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
