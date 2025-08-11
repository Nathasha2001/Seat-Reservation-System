# Seat Reservation System

A MERN stack application for managing seat reservations in an office environment. The system supports both intern and admin functionalities with secure authentication.

## Features

### For Interns
- **Registration & Login**: Secure authentication with company email validation
- **View Available Seats**: Browse available seats by date
- **Make Reservations**: Book seats with time slot selection
- **Reservation History**: View and manage past reservations
- **Cancel/Modify**: Cancel or modify existing reservations

### For Admins
- **Admin Login**: Secure admin authentication
- **Seat Management**: Add, edit, and delete seats
- **Reservation Overview**: View all reservations with filtering
- **Manual Assignment**: Assign seats to interns manually
- **Usage Reports**: Generate usage statistics and reports

## Tech Stack

- **Frontend**: React.js with Vite, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd seat_reservation_system
```

### 2. Backend Setup
```bash
cd backend
npm install
```

### 3. Environment Configuration
Create/update `backend/config.env`:
```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_secure_jwt_secret_key
```

### 4. Frontend Setup
```bash
cd frontend
npm install
```

## Running the Application

### 1. Start the Backend
```bash
cd backend
npm start
```
The server will run on `http://localhost:5000`

### 2. Seed the Database (Optional)
```bash
cd backend
node seedData.js
```
This will create sample seats and test users.

### 3. Start the Frontend
```bash
cd frontend
npm run dev
```
The application will run on `http://localhost:5173`

## Test Accounts

After running the seed script, you can use these test accounts:

### Admin Account
- **Email**: admin@company.com
- **Password**: admin123

### Intern Account
- **Email**: intern@company.com
- **Password**: intern123

## Usage

### For Interns

1. **Registration**: Visit `/intern/register`
   - Enter your name
   - Use a company email (must end with `@company.com`)
   - Create a password (minimum 6 characters)

2. **Login**: Visit `/intern/login`
   - Enter your email and password

3. **Making Reservations**:
   - Select a date
   - Choose from available seats
   - Select a time slot
   - Confirm your reservation

4. **Managing Reservations**:
   - View your reservation history
   - Cancel future reservations
   - Modify existing reservations

### For Admins

1. **Login**: Visit `/admin/login`
   - Use admin credentials

2. **Seat Management**:
   - Add new seats with location details
   - Edit existing seat information
   - Delete seats (if no active reservations)

3. **Reservation Overview**:
   - View all reservations
   - Filter by date or intern ID

4. **Manual Assignment**:
   - Assign seats to interns manually
   - Override automatic booking rules

5. **Usage Reports**:
   - Generate usage statistics
   - View seat utilization by date range

## API Endpoints

### Authentication
- `POST /api/auth/register/intern` - Intern registration
- `POST /api/auth/login/intern` - Intern login
- `POST /api/auth/login/admin` - Admin login

### Seats
- `GET /api/seats/available` - Get available seats by date
- `GET /api/seats` - Get all seats (admin only)
- `POST /api/seats` - Add new seat (admin only)
- `PUT /api/seats/:id` - Update seat (admin only)
- `DELETE /api/seats/:id` - Delete seat (admin only)

### Reservations
- `POST /api/reservations` - Create reservation
- `GET /api/reservations/:internId` - Get intern's reservations
- `PUT /api/reservations/:id/cancel` - Cancel reservation
- `PUT /api/reservations/:id` - Modify reservation
- `GET /api/reservations` - Get all reservations (admin only)
- `POST /api/reservations/manual` - Manual assignment (admin only)

### Reports
- `GET /api/reports/usage` - Generate usage report (admin only)

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Passwords encrypted with bcrypt
- **Role-based Access**: Separate permissions for interns and admins
- **Email Validation**: Company email domain validation for interns
- **Input Validation**: Server-side validation for all inputs

## Validation Rules

### Intern Registration
- Email must end with `@company.com`
- Password must be at least 6 characters
- Email must be unique

### Reservations
- Cannot book past dates
- Must book at least 1 hour in advance
- Only one reservation per day per intern
- Cannot book already reserved seats

## Project Structure

```
seat_reservation_system/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Seat.js
│   │   └── Reservation.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── seatRoutes.js
│   ├── config.env
│   ├── seedData.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── AdminLogin.jsx
│   │   │   │   ├── SeatManagement.jsx
│   │   │   │   ├── ReservationOverview.jsx
│   │   │   │   ├── ManualAssignment.jsx
│   │   │   │   └── UsageReport.jsx
│   │   │   ├── InternRegister.jsx
│   │   │   ├── InternLogin.jsx
│   │   │   ├── SeatList.jsx
│   │   │   ├── ReservationForm.jsx
│   │   │   └── ReservationHistory.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License. 