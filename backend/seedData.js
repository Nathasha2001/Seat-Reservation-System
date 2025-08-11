import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Seat from './models/Seat.js';
import User from './models/User.js';

dotenv.config({ path: './config.env' });

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Seat.deleteMany({});
    await User.deleteMany({});

    // Add sample seats
    const seats = [
      { seatNumber: 'A1', location: 'Floor 1 - Front', status: 'Available' },
      { seatNumber: 'A2', location: 'Floor 1 - Front', status: 'Available' },
      { seatNumber: 'A3', location: 'Floor 1 - Front', status: 'Available' },
      { seatNumber: 'B1', location: 'Floor 1 - Back', status: 'Available' },
      { seatNumber: 'B2', location: 'Floor 1 - Back', status: 'Available' },
      { seatNumber: 'C1', location: 'Floor 2 - Front', status: 'Available' },
      { seatNumber: 'C2', location: 'Floor 2 - Front', status: 'Available' },
      { seatNumber: 'D1', location: 'Floor 2 - Back', status: 'Available' },
      { seatNumber: 'D2', location: 'Floor 2 - Back', status: 'Available' },
      { seatNumber: 'E1', location: 'Floor 3 - Quiet Zone', status: 'Available' },
    ];

    await Seat.insertMany(seats);
    console.log('Sample seats added');

    // Add admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@company.com',
      password: hashedPassword,
      role: 'Admin'
    });
    await adminUser.save();
    console.log('Admin user added');

    // Add a sample intern user
    const internPassword = await bcrypt.hash('intern123', 10);
    const internUser = new User({
      name: 'Sample Intern',
      email: 'intern@company.com',
      password: internPassword,
      role: 'Intern'
    });
    await internUser.save();
    console.log('Sample intern user added');

    console.log('Seed data completed successfully!');
    console.log('\nTest Accounts:');
    console.log('Admin: admin@company.com / admin123');
    console.log('Intern: intern@company.com / intern123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData(); 