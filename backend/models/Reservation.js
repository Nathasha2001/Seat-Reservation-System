import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema({
  internId: { type: String, required: true },
  seatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Seat', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  status: { type: String, enum: ['Active', 'Cancelled'], default: 'Active' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Reservation', reservationSchema); 