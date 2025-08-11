# 🚀 Quick Start Guide

Get the Seat Reservation System up and running in 5 minutes!

## Prerequisites
- Node.js (v16+) installed
- MongoDB running locally or cloud instance
- Git (optional)

## ⚡ Super Quick Setup

### 1. Install Dependencies
```bash
# Run the automated setup script
npm run setup

# Or manually install dependencies
npm run install-all
```

### 2. Configure Database
```bash
# Update backend/config.env with your MongoDB connection
MONGO_URI=mongodb://localhost:27017/seat-reservation
PORT=5000
```

### 3. Seed Sample Data
```bash
npm run seed
```

### 4. Start the Application
```bash
# Start both frontend and backend simultaneously
npm run dev

# Or start them separately:
# Terminal 1: npm run dev-backend
# Terminal 2: npm run dev-frontend
```

### 5. Open Your Browser
Navigate to: **http://localhost:3000**

## 🎯 What You'll See

- **Available Seats Tab**: View all available seats for any date
- **Make Reservation Tab**: Book a seat with time slot selection
- **My Reservations Tab**: Manage your bookings

## 🧪 Test the System

1. **Book a Seat**:
   - Select tomorrow's date
   - Choose any available seat
   - Pick a time slot
   - Click "Confirm Reservation"

2. **View Your Booking**:
   - Go to "My Reservations" tab
   - See your active reservation

3. **Try Validation Rules**:
   - Try booking the same day twice (should fail)
   - Try booking a past date (should fail)

## 🔧 Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
mongosh --eval "db.runCommand('ping')"

# Start MongoDB locally
mongod
```

### Port Already in Use
```bash
# Kill processes on ports 3000 and 5000
npx kill-port 3000 5000
```

### Dependencies Issues
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## 📱 Features to Try

- ✅ **Responsive Design**: Test on mobile/tablet
- ✅ **Real-time Updates**: Book a seat and see it disappear from available list
- ✅ **Validation**: Try breaking the rules
- ✅ **Modification**: Change your reservation date/time
- ✅ **Cancellation**: Cancel a future booking

## 🎉 You're All Set!

The system is now ready for intern use. All validation rules are enforced:
- One seat per day per intern
- No past date bookings
- 1-hour advance notice required
- No double bookings

---

**Need help?** Check the main README.md for detailed documentation. 