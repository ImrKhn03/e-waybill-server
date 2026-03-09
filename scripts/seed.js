import mongoose from 'mongoose';
import dotenv from 'dotenv';
import readline from 'readline';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/as-steel-billing';

// Models
import User from '../server/models/User.js';
import HSNCode from '../server/models/HSNCode.js';

// Check if running in non-interactive mode (for Docker/production)
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

const isNonInteractive = ADMIN_USERNAME && ADMIN_EMAIL && ADMIN_PASSWORD;

const rl = !isNonInteractive ? readline.createInterface({
    input: process.stdin,
    output: process.stdout
}) : null;

const question = (prompt) => new Promise((resolve) => rl.question(prompt, resolve));

const seedDatabase = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB\n');

        // Check if admin user already exists
        const existingAdmin = await User.findOne({ role: 'admin' });

        if (existingAdmin) {
            console.log('✓ Admin user already exists');
        } else {
            let username, email, password;

            if (isNonInteractive) {
                // Production/Docker mode - use environment variables
                console.log('Running in non-interactive mode (using environment variables)');
                username = ADMIN_USERNAME;
                email = ADMIN_EMAIL;
                password = ADMIN_PASSWORD;
            } else {
                // Interactive mode - prompt for credentials
                console.log('Creating admin user...\n');
                username = await question('Enter admin username: ');
                email = await question('Enter admin email: ');
                password = await question('Enter admin password (min 6 chars): ');
            }

            if (!username || !email || !password || password.length < 6) {
                console.error('Error: All fields required, password must be at least 6 characters');
                process.exit(1);
            }

            await User.create({
                username: username.trim(),
                email: email.trim(),
                password: password,
                role: 'admin',
                isActive: true
            });
            console.log('\n✓ Admin user created successfully');
        }

        // Seed HSN codes for steel industry
        const hsnCodes = [
            { code: '7204', description: 'Ferrous waste and scrap', defaultGstRate: 18 },
            { code: '7213', description: 'Bars and rods, hot-rolled', defaultGstRate: 18 },
            { code: '7214', description: 'Other bars and rods of iron or non-alloy steel', defaultGstRate: 18 },
            { code: '7215', description: 'Other bars and rods of iron or non-alloy steel', defaultGstRate: 18 },
            { code: '7216', description: 'Angles, shapes and sections of iron or non-alloy steel', defaultGstRate: 18 },
            { code: '7217', description: 'Wire of iron or non-alloy steel', defaultGstRate: 18 },
            { code: '7219', description: 'Flat-rolled products of stainless steel', defaultGstRate: 18 },
            { code: '7222', description: 'Other bars and rods of stainless steel', defaultGstRate: 18 },
            { code: '7225', description: 'Flat-rolled products of other alloy steel', defaultGstRate: 18 },
            { code: '7228', description: 'Other bars and rods of other alloy steel', defaultGstRate: 18 },
            { code: '7301', description: 'Sheet piling of iron or steel', defaultGstRate: 18 },
            { code: '7304', description: 'Tubes, pipes of iron or steel, seamless', defaultGstRate: 18 },
            { code: '7306', description: 'Other tubes, pipes of iron or steel', defaultGstRate: 18 },
            { code: '7308', description: 'Structures and parts of structures', defaultGstRate: 18 },
            { code: '7312', description: 'Stranded wire, ropes, cables', defaultGstRate: 18 },
            { code: '7314', description: 'Cloth, grill, netting, fencing of iron or steel wire', defaultGstRate: 18 },
        ];

        for (const hsn of hsnCodes) {
            await HSNCode.findOneAndUpdate(
                { code: hsn.code },
                hsn,
                { upsert: true, new: true }
            );
        }
        console.log(`✓ ${hsnCodes.length} HSN codes seeded`);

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
