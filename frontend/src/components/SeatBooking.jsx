
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

function SeatBooking({ selectedDate, onDateChange, internId }) {
  const [seats, setSeats] = useState([]);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [timeSlot, setTimeSlot] = useState('09:00-17:00');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const navigate = useNavigate();

  const timeSlots = [
    { value: '09:00-17:00', label: '9:00 AM - 5:00 PM (Full Day)', icon: '🌅' },
    { value: '09:00-13:00', label: '9:00 AM - 1:00 PM (Morning)', icon: '☀️' },
    { value: '13:00-17:00', label: '1:00 PM - 5:00 PM (Afternoon)', icon: '🌤️' },
    { value: '10:00-18:00', label: '10:00 AM - 6:00 PM (Late Start)', icon: '🌆' }
  ];

  useEffect(() => {
    const fetchSeats = async () => {
      setIsLoading(true);
      try {
        const response = await api.get(`/seats/available?date=${selectedDate}`);
        setSeats(response.data);
        setSelectedSeat(null); // Reset selection when date changes
      } catch (error) {
        console.error('Error fetching seats:', error);
        setMessage('❌ Failed to load available seats. Please try again.');
        setMessageType('error');
      } finally {
        setIsLoading(false);
      }
    };

    if (selectedDate) {
      fetchSeats();
    }
  }, [selectedDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedSeat) {
      setMessage('❌ Please select a seat.');
      setMessageType('error');
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      const response = await api.post('/reservations', {
        internId,
        seatId: selectedSeat._id,
        date: selectedDate,
        timeSlot,
      });
      
      setMessage('✅ Reservation successful! Your seat has been booked.');
      setMessageType('success');
      
      // Reset form
      setSelectedSeat(null);
      setTimeSlot('09:00-17:00');
      
      // Refresh available seats
      const seatsResponse = await api.get(`/seats/available?date=${selectedDate}`);
      setSeats(seatsResponse.data);
      
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error making reservation. Please try again.';
      setMessage(`❌ ${errorMessage}`);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const getLocationColor = (location) => {
    if (location.includes('Window')) return 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-300 shadow-blue-200/50';
    if (location.includes('Quiet')) return 'bg-gradient-to-br from-green-50 to-green-100 border-green-300 shadow-green-200/50';
    if (location.includes('Meeting')) return 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-300 shadow-purple-200/50';
    return 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-300 shadow-gray-200/50';
  };

  const getLocationIcon = (location) => {
    if (location.includes('Window')) return '🪟';
    if (location.includes('Quiet')) return '🤫';
    if (location.includes('Meeting')) return '📊';
    return '📍';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-200 p-4 sm:p-6">
      <div className="container mx-auto max-w-6xl">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800 mb-8 text-center">
          🪑 Seat Booking
        </h1>

        <div className="bg-white bg-opacity-95 rounded-3xl shadow-lg p-6 sm:p-8 transform transition-all hover:shadow-xl">
          {/* Date Display */}
          <div className="mb-8">
            <div className="bg-blue-100 p-4 rounded-lg border border-blue-300 flex items-center space-x-3">
              <span className="text-blue-600 text-xl">📅</span>
              <div>
                <label className="block text-sm font-medium text-blue-700">Selected Date</label>
                <p className="text-lg font-semibold text-blue-900">
                  {new Date(selectedDate).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-500"></div>
              <span className="ml-4 text-blue-700 text-lg">Loading available seats...</span>
            </div>
          ) : (
            <>
              {/* Available Seats Section */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-blue-900">Available Seats</h2>
                  <div className="bg-blue-100 px-4 py-2 rounded-lg">
                    <span className="text-blue-800 font-semibold">{seats.length} seats available</span>
                  </div>
                </div>

                {seats.length === 0 ? (
                  <div className="text-center py-12 bg-yellow-50 border border-yellow-300 rounded-lg animate-slide-in shadow-md shadow-yellow-200/50">
                    <div className="text-6xl mb-4">😔</div>
                    <h3 className="text-xl font-medium text-yellow-800 mb-2">No Available Seats</h3>
                    <p className="text-yellow-700">
                      All seats are booked for this date. Try another date.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                    {seats.map((seat) => (
                      <div
                        key={seat._id}
                        className={`border-2 rounded-lg p-4 transition-all duration-300 cursor-pointer hover:scale-105 hover:shadow-lg ${
                          selectedSeat?._id === seat._id
                            ? 'border-blue-500 bg-blue-50 shadow-lg shadow-blue-200/50'
                            : getLocationColor(seat.location)
                        }`}
                        onClick={() => setSelectedSeat(seat)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-lg font-bold text-blue-900">{seat.seatNumber}</h3>
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                            Available
                          </span>
                        </div>
                        <p className="text-blue-700 mb-2">{seat.location}</p>
                        <div className="flex items-center text-sm text-blue-600">
                          <span className="mr-2">{getLocationIcon(seat.location)}</span>
                          {seat.location.split(' - ')[0]}
                        </div>
                        {selectedSeat?._id === seat._id && (
                          <div className="mt-3 pt-3 border-t border-blue-200">
                            <div className="flex items-center text-blue-600">
                              <span className="mr-2">✅</span>
                              <span className="text-sm font-medium">Selected</span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Time Slot Selection */}
              {selectedSeat && (
                <div className="mb-8">
                  <label className="block text-lg font-medium text-blue-800 mb-3">
                    ⏰ Select Time Slot
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {timeSlots.map((slot) => (
                      <div
                        key={slot.value}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                          timeSlot === slot.value
                            ? 'border-blue-500 bg-blue-50 shadow-lg shadow-blue-200/50'
                            : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-25'
                        }`}
                        onClick={() => setTimeSlot(slot.value)}
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-xl">{slot.icon}</span>
                          <div>
                            <p className="font-medium text-gray-900">{slot.label}</p>
                            <p className="text-sm text-gray-500">{slot.value}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Selected Seat Preview */}
              {selectedSeat && (
                <div className="bg-gradient-to-r from-green-50 to-green-100 p-6 rounded-lg border border-green-200 mb-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-700 font-medium mb-1">Selected Seat</p>
                      <p className="font-bold text-green-900 text-lg">
                        {selectedSeat.seatNumber} - {selectedSeat.location}
                      </p>
                      <p className="text-sm text-green-700 mt-1">{timeSlot}</p>
                    </div>
                    <div className="text-4xl">✅</div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="mb-6">
                <button
                  onClick={handleSubmit}
                  disabled={loading || !selectedSeat || seats.length === 0}
                  className="w-full bg-blue-600 text-white font-semibold py-4 px-6 rounded-lg hover:bg-blue-700 hover:scale-105 transition-all duration-500 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-3"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Booking seat...</span>
                    </>
                  ) : (
                    <>
                      <span>📅</span>
                      <span>Book Selected Seat</span>
                    </>
                  )}
                </button>
              </div>

              {/* Message Display */}
              {message && (
                <div className={`p-4 rounded-lg mb-6 ${
                  messageType === 'success' 
                    ? 'bg-green-50 border border-green-300 text-green-800' 
                    : 'bg-red-50 border border-red-300 text-red-800'
                } animate-slide-in`}>
                  <div className="flex items-center space-x-2">
                    <span>{messageType === 'success' ? '✅' : '❌'}</span>
                    <span>{message}</span>
                  </div>
                </div>
              )}

              {/* Rules Section */}
              <div className="border-t border-gray-200 pt-6">
                <button
                  type="button"
                  onClick={() => setShowRules(!showRules)}
                  className="w-full text-left p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">📋 Reservation Rules</span>
                    <span className="text-gray-500">{showRules ? '▲' : '▼'}</span>
                  </div>
                </button>
                {showRules && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg animate-slide-in">
                    <ul className="text-sm text-gray-700 space-y-2">
                      <li className="flex items-center space-x-2">
                        <span>✅</span>
                        <span>You can only reserve one seat per day</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <span>✅</span>
                        <span>Reservations must be made at least 1 hour in advance</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <span>✅</span>
                        <span>You can cancel your reservation up to 2 hours before the time slot</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <span>✅</span>
                        <span>Seats are available on a first-come, first-served basis</span>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <button
          onClick={() => navigate('/intern')}
          className="mt-6 w-full md:w-auto bg-blue-500 text-white font-semibold py-3 px-6 rounded-lg hover:bg-blue-600 hover:scale-105 transition-all duration-500 shadow-md hover:shadow-lg"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default SeatBooking;
