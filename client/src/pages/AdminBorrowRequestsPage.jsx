import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

const STATUS_COLORS = {
  PENDING: '#f39c12',
  APPROVED: '#3498db',
  BORROWED: '#2ecc71',
  RETURNED: '#95a5a6',
  REJECTED: '#e74c3c',
  OVERDUE: '#c0392b',
};

function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    fetchRequests();
  }, [filterStatus]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (filterStatus) params.append('status', filterStatus);

      const res = await fetch(`${API_URL}/borrow-requests?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Failed to fetch borrow requests');
      const data = await res.json();
      setRequests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus, returnDate) => {
    try {
      const token = localStorage.getItem('token');
      const body = { status: newStatus };
      if (newStatus === 'RETURNED' && returnDate) {
        body.returnDate = returnDate;
      }

      const res = await fetch(`${API_URL}/borrow-requests/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to update status');
      }

      fetchRequests();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading-state">Loading borrow requests...</div>;
  if (error) return <div className="error-state">{error}</div>;

  return (
    <div className="admin-page">
      <h1>Manage Borrow Requests</h1>

      <div className="admin-filters">
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="BORROWED">Borrowed</option>
          <option value="RETURNED">Returned</option>
          <option value="REJECTED">Rejected</option>
          <option value="OVERDUE">Overdue</option>
        </select>
      </div>

      {requests.length === 0 ? (
        <div className="empty-state">No borrow requests found.</div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Book</th>
                <th>Patron</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Fine</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id}>
                  <td>{req.id}</td>
                  <td>
                    <strong>{req.book.title}</strong>
                    <br />
                    <small>{req.book.author}</small>
                  </td>
                  <td>{req.user.name}</td>
                  <td>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: STATUS_COLORS[req.status] }}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td>
                    {req.dueDate
                      ? new Date(req.dueDate).toLocaleDateString()
                      : '—'}
                  </td>
                  <td>
                    {req.fineAmount > 0 ? (
                      <span className="fine-amount">${req.fineAmount.toFixed(2)}</span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="action-cell">
                    {req.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(req.id, 'APPROVED')}
                          className="btn-approve"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(req.id, 'REJECTED')}
                          className="btn-reject"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {req.status === 'APPROVED' && (
                      <button
                        onClick={() => handleStatusUpdate(req.id, 'BORROWED')}
                        className="btn-borrow"
                      >
                        Mark Borrowed
                      </button>
                    )}
                    {req.status === 'BORROWED' && (
                      <button
                        onClick={() =>
                          handleStatusUpdate(req.id, 'RETURNED', new Date().toISOString())
                        }
                        className="btn-return"
                      >
                        Mark Returned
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

export default AdminBorrowRequestsPage;