import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

const BOOKING_STATUS_COLORS = {
  PENDING: '#f39c12',
  CONFIRMED: '#2ecc71',
  CANCELLED: '#e74c3c',
  COMPLETED: '#95a5a6',
};

function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    fetchBookings();
  }, [filterDate]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (filterDate) params.append('date', filterDate);

      const res = await fetch(`${API_URL}/bookings?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Failed to fetch bookings');
      const data = await res.json();
      setBookings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/bookings/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to update status');
      }

      fetchBookings();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading-state">Loading bookings...</div>;
  if (error) return <div className="error-state">{error}</div>;

  return (
    <div className="admin-page">
      <h1>Manage Space Bookings</h1>

      <div className="admin-filters">
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          placeholder="Filter by date"
        />
        {filterDate && (
          <button onClick={() => setFilterDate('')} className="btn-clear-filter">
            Clear
          </button>
        )}
      </div>

      {bookings.length === 0 ? (
        <div className="empty-state">No bookings found.</div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Space</th>
                <th>Patron</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.id}</td>
                  <td>
                    <strong>{booking.spaceId}</strong>
                    {booking.purpose && <br />}
                    {booking.purpose && <small>{booking.purpose}</small>}
                  </td>
                  <td>{booking.user.name}</td>
                  <td>{booking.date}</td>
                  <td>
                    {booking.startTime} – {booking.endTime}
                  </td>
                  <td>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: BOOKING_STATUS_COLORS[booking.status] }}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td className="action-cell">
                    {booking.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(booking.id, 'CONFIRMED')}
                          className="btn-approve"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(booking.id, 'CANCELLED')}
                          className="btn-reject"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {booking.status === 'CONFIRMED' && (
                      <button
                        onClick={() => handleStatusUpdate(booking.id, 'COMPLETED')}
                        className="btn-borrow"
                      >
                        Mark Completed
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminBookingsPage;