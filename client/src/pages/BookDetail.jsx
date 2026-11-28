import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBook = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_URL}/books/${id}`);
        if (!res.ok) throw new Error('Book not found');
        const data = await res.json();
        setBook(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [id]);

  if (loading) {
    return (
      <div className="book-detail skeleton-page">
        <div className="skeleton-line long" />
        <div className="skeleton-line" />
        <div className="skeleton-line" />
        <div className="skeleton-line short" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-state">
        <p>{error}</p>
        <Link to="/">Back to catalog</Link>
      </div>
    );
  }

  return (
    <div className="book-detail">
      <Link to="/" className="back-link">&larr; Back to catalog</Link>
      <div className="book-detail-content">
        <h1>{book.title}</h1>
        <p className="detail-author">by {book.author}</p>
        <div className="detail-meta">
          <span className="detail-genre">{book.genre?.name}</span>
          <span className="detail-isbn">ISBN: {book.isbn}</span>
          <span className="detail-copies">{book.totalCopies} copies available</span>
        </div>
        {book.reviews && book.reviews.length > 0 && (
          <div className="reviews-section">
            <h2>Reviews</h2>
            {book.reviews.map((review) => (
              <div key={review.id} className="review-card">
                <strong>{review.user.name}</strong>
                <span className="review-rating">Rating: {review.rating}/5</span>
                {review.comment && <p>{review.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default BookDetail;