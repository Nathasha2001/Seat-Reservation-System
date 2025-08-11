import express from 'express';
import jwt from 'jsonwebtoken';
import Seat from '../models/Seat.js';
import Reservation from '../models/Reservation.js';

const router = express.Router();

// JWT Authentication Middleware
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Admin-only middleware
const restrictToAdmin = (req, res, next) => {
  if (req.user.role !== 'Admin') {
    return res.status(403).json({ message: 'Access restricted to admins' });
  }
  next();
};

// Get available seats by date
router.get('/seats/available', authenticate, async (req, res) => {
  const { date } = req.query;
  try {
    const selectedDate = new Date(date);
    const reservations = await Reservation.find({ 
      date: { 
        $gte: new Date(selectedDate.setHours(0, 0, 0, 0)),
        $lt: new Date(selectedDate.setHours(23, 59, 59, 999))
      }, 
      status: 'Active' 
    });
    const bookedSeatIds = reservations.map(r => r.seatId.toString());
    const seats = await Seat.find({ _id: { $nin: bookedSeatIds } });
    res.json(seats);
  } catch (error) {
    console.error('Error fetching available seats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all seats (admin only)
router.get('/seats', authenticate, restrictToAdmin, async (req, res) => {
  try {
    const seats = await Seat.find();
    res.json(seats);
  } catch (error) {
    console.error('Error fetching seats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Book a seat
router.post('/reservations', authenticate, async (req, res) => {
  const { internId, seatId, date, timeSlot } = req.body;
  
  // Check if user is intern or admin
  if (req.user.role !== 'Intern' && req.user.role !== 'Admin') {
    return res.status(403).json({ message: 'Access restricted' });
  }
  
  // If intern, ensure they can only book for themselves
  if (req.user.role === 'Intern' && req.user.userId !== internId) {
    return res.status(403).json({ message: 'Cannot book for another intern' });
  }

  const selectedDate = new Date(date);
  const now = new Date();
  
  // Validation: No past dates
  if (selectedDate < now.setHours(now.getHours() - 1)) {
    return res.status(400).json({ message: 'Cannot book past dates or less than 1 hour in advance' });
  }

  // Validation: One seat per day per intern
  const existingReservation = await Reservation.findOne({ 
    internId, 
    date: { 
      $gte: new Date(selectedDate.setHours(0, 0, 0, 0)),
      $lt: new Date(selectedDate.setHours(23, 59, 59, 999))
    }, 
    status: 'Active' 
  });
  if (existingReservation) {
    return res.status(400).json({ message: 'You can only reserve one seat per day' });
  }

  // Validation: Seat not already booked
  const booked = await Reservation.findOne({ 
    seatId, 
    date: { 
      $gte: new Date(selectedDate.setHours(0, 0, 0, 0)),
      $lt: new Date(selectedDate.setHours(23, 59, 59, 999))
    }, 
    status: 'Active' 
  });
  if (booked) {
    return res.status(400).json({ message: 'Seat already booked for this date' });
  }

  try {
    const reservation = new Reservation({ 
      internId, 
      seatId, 
      date: selectedDate, 
      timeSlot, 
      status: 'Active' 
    });
    await reservation.save();
    const populatedReservation = await Reservation.findById(reservation._id).populate('seatId');
    res.status(201).json(populatedReservation);
  } catch (error) {
    console.error('Error creating reservation:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get intern's reservations
router.get('/reservations/:internId', authenticate, async (req, res) => {
  // Check if user is intern or admin
  if (req.user.role !== 'Intern' && req.user.role !== 'Admin') {
    return res.status(403).json({ message: 'Access restricted' });
  }
  
  // If intern, ensure they can only view their own reservations
  if (req.user.role === 'Intern' && req.user.userId !== req.params.internId) {
    return res.status(403).json({ message: 'Cannot view another intern\'s reservations' });
  }

  try {
    const reservations = await Reservation.find({ internId: req.params.internId })
      .populate('seatId')
      .sort({ date: -1 });
    res.json(reservations);
  } catch (error) {
    console.error('Error fetching reservations:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel reservation
router.put('/reservations/:id/cancel', authenticate, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }
    
    // Check if user can cancel this reservation
    if (req.user.role === 'Intern' && req.user.userId !== reservation.internId) {
      return res.status(403).json({ message: 'Cannot cancel another intern\'s reservation' });
    }
    
    if (reservation.status === 'Cancelled') {
      return res.status(400).json({ message: 'Reservation already cancelled' });
    }
    reservation.status = 'Cancelled';
    await reservation.save();
    const populatedReservation = await Reservation.findById(reservation._id).populate('seatId');
    res.json(populatedReservation);
  } catch (error) {
    console.error('Error cancelling reservation:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Modify reservation
router.put('/reservations/:id', authenticate, async (req, res) => {
  const { seatId, date, timeSlot } = req.body;
  const selectedDate = new Date(date);
  const now = new Date();

  // Validation: No past dates
  if (selectedDate < now.setHours(now.getHours() - 1)) {
    return res.status(400).json({ message: 'Cannot modify to past dates or less than 1 hour in advance' });
  }

  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    // Check if user can modify this reservation
    if (req.user.role === 'Intern' && req.user.userId !== reservation.internId) {
      return res.status(403).json({ message: 'Cannot modify another intern\'s reservation' });
    }

    // Validation: One seat per day
    const existingReservation = await Reservation.findOne({
      internId: reservation.internId,
      date: { 
        $gte: new Date(selectedDate.setHours(0, 0, 0, 0)),
        $lt: new Date(selectedDate.setHours(23, 59, 59, 999))
      },
      status: 'Active',
      _id: { $ne: req.params.id },
    });
    if (existingReservation) {
      return res.status(400).json({ message: 'You can only reserve one seat per day' });
    }

    // Validation: Seat not already booked
    const booked = await Reservation.findOne({
      seatId,
      date: { 
        $gte: new Date(selectedDate.setHours(0, 0, 0, 0)),
        $lt: new Date(selectedDate.setHours(23, 59, 59, 999))
      },
      status: 'Active',
      _id: { $ne: req.params.id },
    });
    if (booked) {
      return res.status(400).json({ message: 'Seat already booked for this date' });
    }

    reservation.seatId = seatId;
    reservation.date = selectedDate;
    reservation.timeSlot = timeSlot;
    await reservation.save();
    const populatedReservation = await Reservation.findById(reservation._id).populate('seatId');
    res.json(populatedReservation);
  } catch (error) {
    console.error('Error modifying reservation:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- Admin Routes ---

// Add new seat
router.post('/seats', authenticate, restrictToAdmin, async (req, res) => {
  const { seatNumber, location } = req.body;
  try {
    const existingSeat = await Seat.findOne({ seatNumber });
    if (existingSeat) {
      return res.status(400).json({ message: 'Seat number already exists' });
    }
    const seat = new Seat({ seatNumber, location, status: 'Available' });
    await seat.save();
    res.status(201).json(seat);
  } catch (error) {
    console.error('Error creating seat:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update seat
router.put('/seats/:id', authenticate, restrictToAdmin, async (req, res) => {
  const { seatNumber, location, status } = req.body;
  try {
    const seat = await Seat.findById(req.params.id);
    if (!seat) return res.status(404).json({ message: 'Seat not found' });

    const existingSeat = await Seat.findOne({ seatNumber, _id: { $ne: req.params.id } });
    if (existingSeat) {
      return res.status(400).json({ message: 'Seat number already exists' });
    }

    seat.seatNumber = seatNumber;
    seat.location = location;
    seat.status = status;
    await seat.save();
    res.json(seat);
  } catch (error) {
    console.error('Error updating seat:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete seat
router.delete('/seats/:id', authenticate, restrictToAdmin, async (req, res) => {
  try {
    const seat = await Seat.findById(req.params.id);
    if (!seat) return res.status(404).json({ message: 'Seat not found' });

    const activeReservations = await Reservation.find({ seatId: req.params.id, status: 'Active' });
    if (activeReservations.length > 0) {
      return res.status(400).json({ message: 'Cannot delete seat with active reservations' });
    }

    await seat.deleteOne();
    res.json({ message: 'Seat deleted successfully' });
  } catch (error) {
    console.error('Error deleting seat:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all reservations (admin view)
router.get('/reservations', authenticate, restrictToAdmin, async (req, res) => {
  const { date, internId } = req.query;
  try {
    let query = {};
    if (date) {
      const selectedDate = new Date(date);
      query.date = { 
        $gte: new Date(selectedDate.setHours(0, 0, 0, 0)),
        $lt: new Date(selectedDate.setHours(23, 59, 59, 999))
      };
    }
    if (internId) query.internId = internId;
    
    const reservations = await Reservation.find(query)
      .populate('seatId')
      .sort({ date: -1 });
    res.json(reservations);
  } catch (error) {
    console.error('Error fetching reservations:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Manual seat assignment
router.post('/reservations/manual', authenticate, restrictToAdmin, async (req, res) => {
  const { internId, seatId, date, timeSlot } = req.body;
  const selectedDate = new Date(date);
  const now = new Date();

  // Validation: No past dates
  if (selectedDate < now.setHours(now.getHours() - 1)) {
    return res.status(400).json({ message: 'Cannot assign past dates or less than 1 hour in advance' });
  }

  // Validation: One seat per day per intern
  const existingReservation = await Reservation.findOne({ 
    internId, 
    date: { 
      $gte: new Date(selectedDate.setHours(0, 0, 0, 0)),
      $lt: new Date(selectedDate.setHours(23, 59, 59, 999))
    }, 
    status: 'Active' 
  });
  if (existingReservation) {
    return res.status(400).json({ message: 'Intern already has a reservation for this day' });
  }

  // Validation: Seat not already booked
  const booked = await Reservation.findOne({ 
    seatId, 
    date: { 
      $gte: new Date(selectedDate.setHours(0, 0, 0, 0)),
      $lt: new Date(selectedDate.setHours(23, 59, 59, 999))
    }, 
    status: 'Active' 
  });
  if (booked) {
    return res.status(400).json({ message: 'Seat already booked for this date' });
  }

  try {
    const reservation = new Reservation({ 
      internId, 
      seatId, 
      date: selectedDate, 
      timeSlot, 
      status: 'Active' 
    });
    await reservation.save();
    const populatedReservation = await Reservation.findById(reservation._id).populate('seatId');
    res.status(201).json(populatedReservation);
  } catch (error) {
    console.error('Error creating manual reservation:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate usage report
router.get('/reports/usage', authenticate, restrictToAdmin, async (req, res) => {
  const { startDate, endDate } = req.query;
  try {
    const reservations = await Reservation.find({
      date: { 
        $gte: new Date(startDate), 
        $lte: new Date(endDate) 
      },
      status: 'Active',
    }).populate('seatId');
    
    const totalSeats = await Seat.countDocuments();
    const totalReservations = reservations.length;
    const usageByDate = reservations.reduce((acc, r) => {
      const date = new Date(r.date).toLocaleDateString();
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    // Calculate usage percentage
    const usagePercentage = totalSeats > 0 ? ((totalReservations / totalSeats) * 100).toFixed(2) : 0;

    res.json({
      totalSeats,
      totalReservations,
      usagePercentage,
      usageByDate,
      dateRange: { startDate, endDate }
    });
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router; 