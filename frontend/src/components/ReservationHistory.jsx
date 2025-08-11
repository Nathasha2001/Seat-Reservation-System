import { useState, useEffect } from 'react';
import api from '../utils/api';

function ReservationHistory({ internId }) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modifyingId, setModifyingId] = useState(null);
  const [modifyForm, setModifyForm] = useState({
    seatId: '',
    date: '',
    timeSlot: ''
  });

  const timeSlots = [
    { value: '09:00-17:00', label: '9:00 AM - 5:00 PM (Full Day)', icon: '🌅' },
    { value: '09:00-13:00', label: '9:00 AM - 1:00 PM (Morning)', icon: '☀️' },
    { value: '13:00-17:00', label: '1:00 PM - 5:00 PM (Afternoon)', icon: '🌤️' },
    { value: '10:00-18:00', label: '10:00 AM - 6:00 PM (Late Start)', icon: '🌆' }
  ];

  useEffect(() => {
    fetchReservations();
  }, [internId]);

  const fetchReservations = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/reservations/${internId}`);
      setReservations(response.data);
    } catch (error) {
      console.error('Error fetching reservations:', error);
      setError('Failed to load reservations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation? This action cannot be undone.')) {
      return;
    }

    try {
      await api.put(`/reservations/${id}/cancel`);
      setReservations(reservations.map((r) => 
        r._id === id ? { ...r, status: 'Cancelled' } : r
      ));
    } catch (error) {
      console.error('Error cancelling reservation:', error);
      alert('Failed to cancel reservation. Please try again.');
    }
  };

  const startModify = (reservation) => {
    setModifyingId(reservation._id);
    setModifyForm({
      seatId: reservation.seatId._id,
      date: new Date(reservation.date).toISOString().split('T')[0],
      timeSlot: reservation.timeSlot
    });
  };

  const cancelModify = () => {
    setModifyingId(null);
    setModifyForm({ seatId: '', date: '', timeSlot: '' });
  };

  const handleModify = async (id) => {
    try {
      await api.put(`/reservations/${id}`, modifyForm);
      setReservations(reservations.map((r) => 
        r._id === id ? { 
          ...r, 
          seatId: { ...r.seatId, _id: modifyForm.seatId },
          date: new Date(modifyForm.date),
          timeSlot: modifyForm.timeSlot 
        } : r
      ));
      setModifyingId(null);
      setModifyForm({ seatId: '', date: '', timeSlot: '' });
    } catch (error) {
      console.error('Error modifying reservation:', error);
      const errorMessage = error.response?.data?.message || 'Failed to modify reservation.';
      alert(errorMessage);
    }
  };

  const getStatusBadge = (status, date) => {
    const isPast = new Date(date) < new Date();
    if (status === 'Cancelled') {
      return <div className="badge-danger">Cancelled</div>;
    }
    if (isPast) {
      return <div className="badge-warning">Completed</div>;
    }
    return <div className="badge-success">Active</div>;
  };

  const getTimeSlotIcon = (timeSlot) => {
    const slot = timeSlots.find(s => s.value === timeSlot);
    return slot ? slot.icon : '⏰';
  };

  const getLocationIcon = (location) => {
    if (location.includes('Window')) return '🪟';
    if (location.includes('Quiet')) return '🤫';
    if (location.includes('Meeting')) return '📊';
    return '📍';
  };

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center py-8">
          <div className="loading-spinner w-8 h-8"></div>
          <span className="ml-3 text-gray-600">Loading your reservations...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">📋 Reservation History</h2>
          <p className="text-gray-600">View and manage your bookings</p>
        </div>
        <div className="badge-info">{reservations.length} Total</div>
      </div>

      {error && (
        <div className="alert-danger mb-6 animate-slide-in">
          <div className="flex items-center space-x-2">
            <span>❌</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {reservations.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <div className="text-6xl mb-4">📋</div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">No reservations yet</h4>
          <p className="text-gray-600">Your booking history will appear here once you make your first reservation.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((reservation) => (
            <div key={reservation._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200">
              {modifyingId === reservation._id ? (
                // Edit Form
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-gray-900">✏️ Edit Reservation</h4>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleModify(reservation._id)}
                        className="btn-success btn-sm flex items-center space-x-1"
                      >
                        <span>💾</span>
                        <span>Save</span>
                      </button>
                      <button
                        onClick={cancelModify}
                        className="btn-secondary btn-sm flex items-center space-x-1"
                      >
                        <span>❌</span>
                        <span>Cancel</span>
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                      <input
                        type="date"
                        value={modifyForm.date}
                        onChange={(e) => setModifyForm({...modifyForm, date: e.target.value})}
                        className="input-field"
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Time Slot</label>
                      <select
                        value={modifyForm.timeSlot}
                        onChange={(e) => setModifyForm({...modifyForm, timeSlot: e.target.value})}
                        className="select-field"
                      >
                        {timeSlots.map((slot) => (
                          <option key={slot.value} value={slot.value}>
                            {slot.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Seat</label>
                      <input
                        type="text"
                        value={reservation.seatId.seatNumber}
                        className="input-field"
                        disabled
                      />
                    </div>
                  </div>
                </div>
              ) : (
                // Display Mode
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{getLocationIcon(reservation.seatId.location)}</div>
                      <div>
                        <h4 className="font-bold text-gray-900">{reservation.seatId.seatNumber}</h4>
                        <p className="text-sm text-gray-600">{reservation.seatId.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(reservation.status, reservation.date)}
                      <div className="text-sm text-gray-500">
                        {getTimeSlotIcon(reservation.timeSlot)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Date</p>
                      <p className="font-medium text-gray-900">
                        {new Date(reservation.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Time</p>
                      <p className="font-medium text-gray-900">{reservation.timeSlot}</p>
                    </div>
                  </div>
                  
                  {reservation.status !== 'Cancelled' && new Date(reservation.date) > new Date() && (
                    <div className="flex space-x-2 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => startModify(reservation)}
                        className="btn-secondary btn-sm flex items-center space-x-1"
                      >
                        <span>✏️</span>
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleCancel(reservation._id)}
                        className="btn-danger btn-sm flex items-center space-x-1"
                      >
                        <span>❌</span>
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReservationHistory; 