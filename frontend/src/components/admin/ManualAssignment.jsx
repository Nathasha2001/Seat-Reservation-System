import { useState, useEffect } from 'react';
import api from '../../utils/api';

function ManualAssignment() {
  const [seats, setSeats] = useState([]);
  const [internId, setInternId] = useState('');
  const [seatId, setSeatId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('09:00-17:00');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);

  const timeSlots = [
    '09:00-17:00',
    '10:00-18:00',
    '11:00-19:00',
    '12:00-20:00'
  ];

  useEffect(() => {
    fetchAvailableSeats();
  }, [date]);

  const fetchAvailableSeats = async () => {
    try {
      const response = await api.get(`/seats/available?date=${date}`);
      setSeats(response.data);
      if (response.data.length > 0 && !seatId) {
        setSeatId(response.data[0]._id);
      }
    } catch (error) {
      console.error('Error fetching available seats:', error);
      setMessage('Failed to load available seats');
      setMessageType('error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!internId.trim()) {
      setMessage('Please enter an Intern ID');
      setMessageType('error');
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      const response = await api.post('/reservations/manual', {
        internId: internId.trim(),
        seatId,
        date,
        timeSlot,
      });
      
      setMessage('✅ Seat assigned successfully!');
      setMessageType('success');
      setInternId('');
      
      // Refresh available seats
      fetchAvailableSeats();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error assigning seat';
      setMessage(`❌ ${errorMessage}`);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setInternId('');
    setSeatId(seats.length > 0 ? seats[0]._id : '');
    setDate(new Date().toISOString().split('T')[0]);
    setTimeSlot('09:00-17:00');
    setMessage('');
  };

  return (
    <div className="card mb-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">👤 Manual Seat Assignment</h2>
      
      {/* Assignment Form */}
      <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Intern ID *
            </label>
            <input
              type="text"
              value={internId}
              onChange={(e) => setInternId(e.target.value)}
              className="input-field"
              placeholder="e.g., intern123, john_doe"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Seat *
            </label>
            {seats.length === 0 ? (
              <p className="text-red-600 text-sm">No available seats for this date</p>
            ) : (
              <select
                value={seatId}
                onChange={(e) => setSeatId(e.target.value)}
                className="input-field"
                required
              >
                {seats.map((seat) => (
                  <option key={seat._id} value={seat._id}>
                    {seat.seatNumber} - {seat.location}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time Slot *
            </label>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className="input-field"
              required
            >
              {timeSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button 
            type="submit" 
            className="btn-primary"
            disabled={loading || seats.length === 0}
          >
            {loading ? 'Assigning...' : 'Assign Seat'}
          </button>
          <button 
            type="button" 
            onClick={clearForm}
            className="btn-secondary"
          >
            Clear Form
          </button>
        </div>
        
        {message && (
          <p className={`mt-3 text-sm ${messageType === 'success' ? 'text-green-600' : 'text-red-600'}`}>
            {message}
          </p>
        )}
      </form>

      {/* Assignment Rules */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800 mb-2">📋 Assignment Rules</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Cannot assign seats for past dates or less than 1 hour in advance</li>
          <li>• Each intern can only have one seat per day</li>
          <li>• Cannot assign a seat that's already booked for the selected date</li>
          <li>• Only available seats are shown for the selected date</li>
        </ul>
      </div>

      {/* Available Seats Preview */}
      {seats.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">
            Available Seats for {new Date(date).toLocaleDateString()}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {seats.slice(0, 6).map((seat) => (
              <div key={seat._id} className="border border-gray-200 rounded-lg p-3 bg-green-50">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-800">{seat.seatNumber}</p>
                    <p className="text-sm text-gray-600">{seat.location}</p>
                  </div>
                  <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                    Available
                  </span>
                </div>
              </div>
            ))}
            {seats.length > 6 && (
              <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 flex items-center justify-center">
                <p className="text-sm text-gray-600">
                  +{seats.length - 6} more seats
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ManualAssignment; 