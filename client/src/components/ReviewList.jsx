import StarRating from './StarRating.jsx';

const API_URL = import.meta.env.VITE_API_URL;

function ReviewList({ reviews, bookId, currentUser, onReviewDeleted }) {
  const token = localStorage.getItem('token');

  const handleDelete = async (reviewId) => {
    if (!confirm('Are you sure you want to delete this review?')) return;

    try {
      const res = await fetch(`${API_URL}/books/${bookId}/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Failed to delete review');
      onReviewDeleted(reviewId);
    } catch (err) {
      alert(err.message);
    }
  };

  if (!reviews || reviews.length === 0) {
    return <p className="no-reviews">No reviews yet. Be the first to review this book!</p>;
  }

  return (
    <div className="review-list">
      {reviews.map((review) => {
        const isOwner = currentUser && review.user.id === currentUser.id;
        const isLibrarian = currentUser && currentUser.role === 'LIBRARIAN';

        return (
          <div key={review.id} className="review-card">
            <div className="review-header">
              <strong>{review.user.name}</strong>
              <StarRating rating={review.rating} size="sm" />
              <span className="review-date">
                {new Date(review.createdAt).toLocaleDateString()}
              </span>
            </div>
            {review.comment && <p className="review-comment">{review.comment}</p>}
            {(isOwner || isLibrarian) && (
              <button
                onClick={() => handleDelete(review.id)}
                className="delete-review-btn"
              >
                Delete
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default ReviewList;