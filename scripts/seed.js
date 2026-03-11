import mongoose from 'mongoose';
import dotenv from 'dotenv';
import readline from 'readline';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/as-steel-billing';

// Models
import User from '../server/models/User.js';

// Check if running in non-interactive mode (for Docker/production)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

const isNonInteractive = ADMIN_EMAIL && ADMIN_PASSWORD;

const rl = !isNonInteractive ? readline.createInterface({
    input: process.stdin,
    output: process.stdout
}) : null;

const question = (prompt) => new Promise((resolve) => rl.question(prompt, resolve));

const seedDatabase = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB\n');

        // Check if appAdmin user already exists
        const existingAdmin = await User.findOne({ role: 'appAdmin' });

        if (existingAdmin) {
            console.log(`✓ Super Admin already exists (${existingAdmin.email})`);
        } else {
            let email, password;

            if (isNonInteractive) {
                console.log('Running in non-interactive mode (using environment variables)');
                email = ADMIN_EMAIL;
                password = ADMIN_PASSWORD;
            } else {
                console.log('Creating Super Admin (appAdmin) user...\n');
                email = await question('Enter admin email: ');
                password = await question('Enter admin password (min 6 chars): ');
            }

            if (!email || !password || password.length < 6) {
                console.error('Error: Email and password required, password must be at least 6 characters');
                process.exit(1);
            }

            const username = email.split('@')[0];

            const adminUser = new User({
                username: username.trim(),
                email: email.trim(),
                password: password,
                role: 'appAdmin',
                emailVerified: true,
                isApproved: true,
                isActive: true
            });
            await adminUser.save();

            console.log(`\n✓ Super Admin created successfully (${email})`);
        }

        console.log('\n✅ Database seeding completed successfully!');

        if (rl) rl.close();
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        if (rl) rl.close();
        process.exit(1);
    }
};

seedDatabase();
