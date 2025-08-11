import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminLogin from './components/admin/AdminLogin';
import InternRegister from './components/InternRegister';
import InternLogin from './components/InternLogin';
import SeatManagement from './components/admin/SeatManagement';
import ReservationOverview from './components/admin/ReservationOverview';
import ManualAssignment from './components/admin/ManualAssignment';
import UsageReport from './components/admin/UsageReport';
import SeatBooking from './components/SeatBooking';
import ReservationHistory from './components/ReservationHistory';

import './App.css';

// Landing Page Component
function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-mesh relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-success-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-40 left-40 w-60 h-60 bg-warning-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{animationDelay: '4s'}}></div>
      </div>

      <div className="container-responsive py-16 relative z-10">
        <div className="text-center mb-16">
          <div className="w-32 h-32 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center mx-auto mb-8 shadow-glow animate-bounce-in">
            <span className="text-white text-5xl animate-float">🪑</span>
          </div>
          <h1 className="text-6xl font-bold text-white mb-6 animate-slide-up">
            Smart Seat Reservation
          </h1>
          <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto animate-slide-up" style={{animationDelay: '0.2s'}}>
            Experience the future of workspace management with our intuitive seat booking system. 
            Perfect for teams, interns, and organizations seeking efficiency and elegance.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-12 animate-slide-up" style={{animationDelay: '0.4s'}}>
            <a 
              href="/intern/login" 
              className="btn-primary btn-lg flex items-center justify-center space-x-3 glow-effect"
            >
              <span className="text-2xl">👨‍🎓</span>
              <span>Intern Access</span>
            </a>
            <a 
              href="/admin/login" 
              className="btn-secondary btn-lg flex items-center justify-center space-x-3"
            >
              <span className="text-2xl">👨‍💼</span>
              <span>Admin Access</span>
            </a>
          </div>
        </div>

        {/* Enhanced Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="card-hover text-center animate-slide-up" style={{animationDelay: '0.6s'}}>
            <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow">
              <span className="text-3xl">📅</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Smart Booking</h3>
            <p className="text-gray-600">Intuitive seat reservation with real-time availability</p>
          </div>
          
          <div className="card-hover text-center animate-slide-up" style={{animationDelay: '0.8s'}}>
            <div className="w-20 h-20 bg-gradient-to-br from-success-400 to-success-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-success-glow">
              <span className="text-3xl">⚡</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Real-time Updates</h3>
            <p className="text-gray-600">Instant notifications and live availability tracking</p>
          </div>
          
          <div className="card-hover text-center animate-slide-up" style={{animationDelay: '1s'}}>
            <div className="w-20 h-20 bg-gradient-to-br from-warning-400 to-warning-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-warning-glow">
              <span className="text-3xl">📊</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Analytics Dashboard</h3>
            <p className="text-gray-600">Comprehensive insights and usage analytics</p>
          </div>
        </div>

        {/* Enhanced CTA Section */}
        <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-12 text-center border border-white/20 animate-slide-up" style={{animationDelay: '1.2s'}}>
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Transform Your Workspace?</h2>
          <p className="text-white/90 mb-8 text-lg">
            Join thousands of users who have already revolutionized their workspace management
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <a 
              href="/intern/register" 
              className="btn-primary flex items-center justify-center space-x-3 animate-heartbeat"
            >
              <span className="text-xl">📝</span>
              <span>Register as Intern</span>
            </a>
            <a 
              href="/intern/login" 
              className="btn-secondary flex items-center justify-center space-x-3"
            >
              <span className="text-xl">🔐</span>
              <span>Sign In</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        // Check if token is expired
        if (decoded.exp && decoded.exp * 1000 < Date.now()) {
          localStorage.removeItem('token');
          setIsLoading(false);
          return;
        }
        setUser({ userId: decoded.userId, role: decoded.role });
      } catch (error) {
        localStorage.removeItem('token');
      }
    }
    setIsLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen gradient-primary flex items-center justify-center">
        <div className="card-glass p-12 text-center animate-bounce-in">
          <div className="loading-spinner w-16 h-16 mx-auto mb-6"></div>
          <p className="text-gray-600 animate-pulse text-lg">Loading your workspace...</p>
          <div className="loading-dots mt-4 justify-center">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200">
        {/* Enhanced Header */}
        <header className="glass border-b border-white/20 sticky top-0 z-40 backdrop-blur-md">
          <div className="container-responsive">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-glow animate-pulse-slow">
                    <span className="text-white font-bold text-xl">🪑</span>
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                      Seat Reservation
                    </h1>
                    <p className="text-sm text-gray-500">Smart workspace management</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                {user && (
                  <div className="flex items-center space-x-3">
                    <div className="hidden sm:flex items-center space-x-3 bg-white/50 rounded-xl px-4 py-2 backdrop-blur-sm">
                      <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center animate-heartbeat">
                        <span className="text-primary-600 font-medium text-sm">
                          {user.role === 'Admin' ? '👨‍💼' : '👨‍🎓'}
                        </span>
                      </div>
                      <div className="text-sm">
                        <p className="font-medium text-gray-900">
                          {user.role === 'Admin' ? 'Administrator' : `Intern #${user.userId}`}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="btn-danger btn-sm flex items-center space-x-2 animate-wiggle"
                    >
                      <span>🚪</span>
                      <span className="hidden sm:inline">Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container-responsive py-8">
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/admin/login" 
              element={!user ? <AdminLogin setUser={setUser} /> : <Navigate to="/admin" />} 
            />
            <Route 
              path="/intern/register" 
              element={!user ? <InternRegister /> : <Navigate to="/intern" />} 
            />
            <Route 
              path="/intern/login" 
              element={!user ? <InternLogin setUser={setUser} /> : <Navigate to="/intern" />} 
            />

            {/* Landing Page */}
            <Route 
              path="/landing" 
              element={!user ? <LandingPage /> : <Navigate to={user.role === 'Admin' ? '/admin' : '/intern'} />} 
            />

            {/* Protected Intern Routes */}
            <Route
              path="/intern"
              element={
                user && user.role === 'Intern' ? (
                  <div className="space-y-8">
                    {/* Enhanced Welcome Section */}
                    <div className="card-hover animate-bounce-in">
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h2 className="text-4xl font-bold text-gray-900 mb-3 animate-slide-up">
                            Welcome back! 👋
                          </h2>
                          <p className="text-gray-600 text-lg animate-slide-up" style={{animationDelay: '0.2s'}}>
                            Ready to find your perfect workspace for today?
                          </p>
                        </div>
                        <div className="hidden sm:block">
                          <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center animate-float shadow-glow">
                            <span className="text-white text-3xl">🪑</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Enhanced Date Selection */}
                      <div className="bg-gradient-to-r from-primary-50 via-primary-100 to-primary-200 p-8 rounded-2xl border border-primary-200 shadow-soft">
                        <div className="flex items-center space-x-6">
                          <div className="flex-1">
                            <label className="block text-xl font-semibold text-primary-900 mb-4">
                              📅 Select Your Workspace Date
                            </label>
                            <input
                              type="date"
                              value={selectedDate}
                              onChange={(e) => setSelectedDate(e.target.value)}
                              className="input-field max-w-xs"
                              min={new Date().toISOString().split('T')[0]}
                            />
                            <p className="text-sm text-primary-700 mt-3">
                              💡 You can only book seats for future dates with at least 1 hour advance notice.
                            </p>
                          </div>
                          <div className="hidden lg:block">
                            <div className="text-right">
                              <p className="text-sm text-primary-600 font-medium">Selected Date</p>
                              <p className="text-xl font-bold text-primary-900">
                                {new Date(selectedDate).toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Main Content Sections */}
                    <div className="space-y-8">
                      <SeatBooking selectedDate={selectedDate} onDateChange={setSelectedDate} internId={user.userId} />
                      <ReservationHistory internId={user.userId} />
                    </div>
                  </div>
                ) : (
                  <Navigate to="/intern/login" />
                )
              }
            />

            {/* Protected Admin Routes */}
            <Route
              path="/admin"
              element={
                user && user.role === 'Admin' ? (
                  <div className="space-y-8">
                    {/* Enhanced Admin Dashboard Header */}
                    <div className="card-hover animate-bounce-in">
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h2 className="text-4xl font-bold text-gray-900 mb-3 animate-slide-up">
                            Administrative Dashboard 🛠️
                          </h2>
                          <p className="text-gray-600 text-lg animate-slide-up" style={{animationDelay: '0.2s'}}>
                            Manage seats, reservations, and system overview with powerful tools
                          </p>
                        </div>
                        <div className="hidden sm:flex items-center space-x-3">
                          <div className="badge-success animate-heartbeat">System Active</div>
                          <div className="badge-info animate-pulse-slow">Admin Mode</div>
                        </div>
                      </div>
                    </div>

                    {/* Admin Tools Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <SeatManagement />
                      <ReservationOverview />
                      <ManualAssignment />
                      <UsageReport />
                    </div>
                  </div>
                ) : (
                  <Navigate to="/admin/login" />
                )
              }
            />
            
            {/* Default Route */}
            <Route 
              path="/" 
              element={<Navigate to={user ? (user.role === 'Admin' ? '/admin' : '/intern') : '/landing'} />} 
            />
          </Routes>
        </main>

        {/* Enhanced Footer */}
        <footer className="glass border-t border-white/20 mt-16 backdrop-blur-md">
          <div className="container-responsive py-8">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-glow">
                  <span className="text-white text-sm font-bold">🪑</span>
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    © 2024 Seat Reservation System
                  </p>
                  <p className="text-xs text-gray-500">
                    {user ? (user.role === 'Admin' ? 'Administrative Dashboard' : 'Built for interns') : 'Welcome to the seat reservation system'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                <span className="animate-pulse-slow">🔒 Secure</span>
                <span className="animate-pulse-slow" style={{animationDelay: '0.5s'}}>⚡ Fast</span>
                <span className="animate-pulse-slow" style={{animationDelay: '1s'}}>📱 Responsive</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App; 