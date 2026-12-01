import { Routes, Route, Navigate } from 'react-router-dom';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import AdminBorrowRequestsPage from './pages/AdminBorrowRequestsPage.jsx';
import AdminBookingsPage from './pages/AdminBookingsPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Navbar from './components/Navbar.jsx';

function App() {
  return (
    <ReadingListProvider>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/reading-list" element={<ReadingListPage />} />
          <Route
            path="/book-space"
            element={
              <ProtectedRoute>
                <SpaceBookingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/borrow-requests"
            element={
              <ProtectedRoute>
                <AdminBorrowRequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute>
                <AdminBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </ReadingListProvider>
  );
}

export default App;