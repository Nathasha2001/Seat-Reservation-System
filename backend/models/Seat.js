import mongoose from 'mongoose';

const seatSchema = new mongoose.Schema({
  seatNumber: { type: String, required: true, unique: true },
  location: { type: String, required: true },
  status: { type: String, enum: ['Available', 'Unavailable'], default: 'Available' },
});

export default mongoose.model('Seat', seatSchema); 