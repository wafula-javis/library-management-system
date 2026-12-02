function StarRating({ rating, onRate, size = 'md' }) {
  const stars = [1, 2, 3, 4, 5];
  const sizeClass = size === 'lg' ? 'star-lg' : size === 'sm' ? 'star-sm' : '';

  return (
    <div className={`star-rating ${sizeClass}`}>
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          className={`star ${star <= rating ? 'filled' : ''}`}
          onClick={() => onRate && onRate(star)}
          disabled={!onRate}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default StarRating;