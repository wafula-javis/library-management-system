import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL;

function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [space, setSpace] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [purpose, setPurpose] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [spacesLoading, setSpacesLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const fetchSpaces = async () => {
      try {
        const res = await fetch(`${API_URL}/spaces`);
        if (!res.ok) throw new Error('Failed to fetch spaces');
        const data = await res.json();
        setSpaces(data);
      } catch (err) {
        console.error(err);
      } finally {
        setSpacesLoading(false);
      }
    };
    fetchSpaces();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (startTime >= endTime) {
      setError('End time must be after start time');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ spaceId: space, date, startTime, endTime, purpose }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Booking failed');
      }

      setSuccess('Space booked successfully!');
      setSpace('');
      setDate('');
      setStartTime('');
      setEndTime('');
      setPurpose('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="booking-page">
      <div className="booking-card">
        <h1>Book a Library Space</h1>
        <p className="booking-subtitle">Reserve a study room or space for your session</p>

        {error && <div className="booking-error">{error}</div>}
        {success && <div className="booking-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="space">Space</label>
            <select
              id="space"
              value={space}
              onChange={(e) => setSpace(e.target.value)}
              required
              disabled={spacesLoading}
            >
              <option value="">
                {spacesLoading ? 'Loading spaces...' : 'Select a space...'}
              </option>
              {spaces.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (capacity: {s.capacity})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={today}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startTime">Start Time</label>
              <input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="endTime">End Time</label>
              <input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="purpose">Purpose (optional)</label>
            <textarea
              id="purpose"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Brief description of your session..."
              rows={3}
            />
          </div>

          <button type="submit" disabled={loading || spacesLoading} className="booking-btn">
            {loading ? 'Booking...' : 'Book Space'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SpaceBookingPage;