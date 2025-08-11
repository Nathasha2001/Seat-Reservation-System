import { useState, useEffect } from 'react';
import api from '../../utils/api';

function ReservationOverview() {
  const [reservations, setReservations] = useState([]);
  const [date, setDate] = useState('');
  const [internId, setInternId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReservations();
  }, [date, internId]);

  const fetchReservations = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (date) params.date = date;
      if (internId) params.internId = internId;
      
      const response = await api.get('/reservations', { params });
      setReservations(response.data);
    } catch (error) {
      console.error('Error fetching reservations:', error);
      setError('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setDate('');
    setInternId('');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDateStatus = (date) => {
    const reservationDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (reservationDate < today) {
      return 'Past';
    } else if (reservationDate.getTime() === today.getTime()) {
      return 'Today';
    } else {
      return 'Future';
    }
  };

  return (
    <div className="card mb-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">📋 Reservation Overview</h2>
      
      {/* Filters */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Intern ID
            </label>
            <input
              type="text"
              value={internId}
              onChange={(e) => setInternId(e.target.value)}
              className="input-field"
              placeholder="Enter Intern ID"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="btn-secondary w-full"
            >
              Clear Filters
            </button>
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          Showing {reservations.length} reservation{reservations.length !== 1 ? 's' : ''}
          {date && ` for ${new Date(date).toLocaleDateString()}`}
          {internId && ` for Intern ${internId}`}
        </div>
      </div>

      {/* Reservations List */}
      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          <p className="mt-2 text-gray-600">Loading reservations...</p>
        </div>
      ) : error ? (
        <div className="text-center py-8">
          <p className="text-red-600">{error}</p>
          <button onClick={fetchReservations} className="btn-primary mt-2">
            Try Again
          </button>
        </div>
      ) : reservations.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No reservations found.</p>
          {date || internId ? (
            <button onClick={clearFilters} className="btn-primary mt-2">
              Clear Filters
            </button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((reservation) => (
            <div key={reservation._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-semibold text-lg text-gray-800">
                    Intern {reservation.internId}
                  </h4>
                  <p className="text-gray-600">
                    Seat {reservation.seatId?.seatNumber} • {reservation.seatId?.location}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(reservation.status)}`}>
                    {reservation.status}
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    getDateStatus(reservation.date) === 'Past' 
                      ? 'bg-gray-100 text-gray-800'
                      : getDateStatus(reservation.date) === 'Today'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {getDateStatus(reservation.date)}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Date:</span>
                  <p className="text-gray-600">
                    {new Date(reservation.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Time Slot:</span>
                  <p className="text-gray-600">{reservation.timeSlot}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Created:</span>
                  <p className="text-gray-600">
                    {new Date(reservation.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReservationOverview; 