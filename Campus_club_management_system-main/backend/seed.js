import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import Club from './src/models/Club.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus_club_mgmt';

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data (optional – remove if you want to keep existing)
    await User.deleteMany({});
    await Club.deleteMany({});
    console.log('Cleared existing users and clubs');

    // Create admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Admin@123',
      role: 'admin',
    });

    // Create coordinator
    const coordinator = await User.create({
      name: 'Radha',
      email: 'co@example.com',
      password: 'pass123',
      role: 'coordinator',
    });

    // Create organizer (club lead)
    const organizer = await User.create({
      name: 'Sanika',
      email: 's@example.com',
      password: '123456',
      role: 'organizer',
    });

    // Create student
    const student = await User.create({
      name: 'user',
      email: 'user@example.com',
      password: '123456',
      role: 'student',
    });

    // Create a club
    const club = await Club.create({
      name: 'GDGC',
      clubCode: 'google',
      description: 'Technology enthusiasts club',
      organizerId: organizer._id,
      coordinatorId: coordinator._id,
      createdBy: admin._id,
      category: 'technology',
      isActive: true,
    });

    // Assign club to organizer and coordinator
    organizer.clubId = club._id;
    await organizer.save();
    coordinator.clubId = club._id;
    await coordinator.save();

    console.log('✅ Seed completed successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin:      admin@example.com / Admin@123');
    console.log('Coordinator: coordinator@example.com / Coord@123');
    console.log('Organizer:   organizer@example.com / Organizer@123');
    console.log('Student:     student@example.com / Student@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Club created: ${club.name} (${club.clubCode})`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();