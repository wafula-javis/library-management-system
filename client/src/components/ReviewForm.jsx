import { useState } from 'react';
import StarRating from './StarRating.jsx';

const API_URL = import.meta.env.VITE_API_URL;

function ReviewForm({ bookId, onReviewAdded }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');

  if (!token) {
    return <p className="login-prompt">Please <a href="/login">login</a> to leave a review.</p>;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/books/${bookId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating, comment: comment || undefined }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to submit review');
      }

      const review = await res.json();
      onReviewAdded(review);
      setRating(0);
      setComment('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="review-form">
      <h3>Leave a Review</h3>
      {error && <div className="review-error">{error}</div>}
      <div className="form-group">
        <label>Your Rating</label>
        <StarRating rating={rating} onRate={setRating} size="lg" />
      </div>
      <div className="form-group">
        <label htmlFor="comment">Comment (optional)</label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          placeholder="Share your thoughts about this book..."
        />
      </div>
      <button type="submit" disabled={loading} className="submit-review-btn">
        {loading ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
}

export default ReviewForm;