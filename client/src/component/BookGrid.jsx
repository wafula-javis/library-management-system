import BookCard from './BookCard.jsx';

function BookGrid({ books, loading, error }) {
  if (loading) {
    return (
      <div className="book-grid loading-state">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="book-card skeleton">
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
            <div className="skeleton-line shorter" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="error-state">Error loading books: {error}</div>;
  }

  if (!books || books.length === 0) {
    return <div className="empty-state">No books found matching your criteria.</div>;
  }

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

export default BookGrid;