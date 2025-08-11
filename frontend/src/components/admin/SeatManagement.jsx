import { useState, useEffect } from 'react';
import api from '../../utils/api';

function SeatManagement() {
  const [seats, setSeats] = useState([]);
  const [seatNumber, setSeatNumber] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('Available');
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSeats();
  }, []);

  const fetchSeats = async () => {
    try {
      const response = await api.get('/seats');
      setSeats(response.data);
    } catch (error) {
      console.error('Error fetching seats:', error);
      setMessage('Failed to load seats');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    try {
      if (editId) {
        const response = await api.put(`/seats/${editId}`, {
          seatNumber,
          location,
          status,
        });
        setSeats(seats.map((seat) => (seat._id === editId ? response.data : seat)));
        setMessage('✅ Seat updated successfully!');
        setMessageType('success');
      } else {
        const response = await api.post('/seats', {
          seatNumber,
          location,
        });
        setSeats([...seats, response.data]);
        setMessage('✅ Seat added successfully!');
        setMessageType('success');
      }
      setSeatNumber('');
      setLocation('');
      setStatus('Available');
      setEditId(null);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error saving seat';
      setMessage(`❌ ${errorMessage}`);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (seat) => {
    setEditId(seat._id);
    setSeatNumber(seat.seatNumber);
    setLocation(seat.location);
    setStatus(seat.status);
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setSeatNumber('');
    setLocation('');
    setStatus('Available');
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this seat? This action cannot be undone.')) {
      return;
    }
    
    try {
      await api.delete(`/seats/${id}`);
      setSeats(seats.filter((seat) => seat._id !== id));
      setMessage('✅ Seat deleted successfully!');
      setMessageType('success');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error deleting seat';
      setMessage(`❌ ${errorMessage}`);
      setMessageType('error');
    }
  };

  const getStatusColor = (status) => {
    return status === 'Available' ? 'success' : 'danger';
  };

  const getLocationIcon = (location) => {
    if (location.includes('Window')) return '🪟';
    if (location.includes('Quiet')) return '🤫';
    if (location.includes('Meeting')) return '📊';
    return '📍';
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center py-12">
          <div className="loading-spinner w-8 h-8"></div>
          <span className="ml-3 text-gray-600">Loading seats...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">🪑 Seat Management</h2>
          <p className="text-gray-600">Add, edit, and manage workspace seats</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="badge-success">{seats.length} Total Seats</div>
          <div className="badge-info">{seats.filter(s => s.status === 'Available').length} Available</div>
        </div>
      </div>
      
      {/* Add/Edit Form */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-xl border border-gray-200 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {editId ? '✏️ Edit Seat' : '➕ Add New Seat'}
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="input-field-floating">
              <input
                type="text"
                value={seatNumber}
                onChange={(e) => setSeatNumber(e.target.value)}
                className="peer"
                placeholder=" "
                required
                disabled={loading}
              />
              <label>Seat Number *</label>
            </div>
            
            <div className="input-field-floating">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="peer"
                placeholder=" "
                required
                disabled={loading}
              />
              <label>Location *</label>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="select-field"
                disabled={loading}
              >
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button 
              type="submit" 
              className="btn-primary flex items-center space-x-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="loading-spinner w-4 h-4"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span>{editId ? '💾' : '➕'}</span>
                  <span>{editId ? 'Update Seat' : 'Add Seat'}</span>
                </>
              )}
            </button>
            {editId && (
              <button 
                type="button" 
                onClick={handleCancelEdit}
                className="btn-secondary flex items-center space-x-2"
                disabled={loading}
              >
                <span>❌</span>
                <span>Cancel</span>
              </button>
            )}
          </div>
        </form>
        
        {message && (
          <div className={`alert ${messageType === 'success' ? 'alert-success' : 'alert-danger'} mt-4 animate-slide-in`}>
            <div className="flex items-center space-x-2">
              <span>{messageType === 'success' ? '✅' : '❌'}</span>
              <span>{message}</span>
            </div>
          </div>
        )}
      </div>

      {/* Seats List */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Current Seats</h3>
          <div className="text-sm text-gray-500">
            Showing {seats.length} seat{seats.length !== 1 ? 's' : ''}
          </div>
        </div>
        
        {seats.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
            <div className="text-6xl mb-4">🪑</div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">No seats found</h4>
            <p className="text-gray-600">Add your first seat using the form above to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {seats.map((seat) => (
              <div key={seat._id} className="card-hover group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{getLocationIcon(seat.location)}</span>
                    <h4 className="font-bold text-lg text-gray-900">{seat.seatNumber}</h4>
                  </div>
                  <div className={`badge-${getStatusColor(seat.status)}`}>
                    {seat.status}
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{seat.location}</p>
                
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={() => handleEdit(seat)}
                    className="btn-secondary btn-sm flex items-center space-x-1"
                    title="Edit seat"
                  >
                    <span>✏️</span>
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(seat._id)}
                    className="btn-danger btn-sm flex items-center space-x-1"
                    title="Delete seat"
                  >
                    <span>🗑️</span>
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SeatManagement; 