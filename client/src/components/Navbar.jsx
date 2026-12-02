import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

function Navbar() {
  const { books } = useReadingList();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">📚 Library</Link>
      </div>
      <div className="navbar-links">
        <Link to="/" className="nav-link">Catalog</Link>
        <Link to="/book-space" className="nav-link">Book a Space</Link>
        <Link to="/reading-list" className="nav-link reading-list-link">
          Reading List
          {books.length > 0 && <span className="badge">{books.length}</span>}
        </Link>
        {user?.role === 'LIBRARIAN' && (
          <>
            <Link to="/admin/books" className="nav-link">Books</Link>
            <Link to="/admin/borrow-requests" className="nav-link">Borrow Requests</Link>
            <Link to="/admin/bookings" className="nav-link">Bookings</Link>
          </>
        )}
        {user ? (
          <>
            <span className="nav-user">Hi, {user.name}</span>
            <button onClick={handleLogout} className="nav-btn logout-btn">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="nav-btn register-btn">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;