import { Link } from 'react-router-dom';

function BookCard({ book }) {
  return (
    <Link to={`/books/${book.id}`} className="book-card" key={book.id}>
      <div className="book-card-content">
        <h3>{book.title}</h3>
        <p className="book-author">by {book.author}</p>
        <span className="book-genre">{book.genre?.name}</span>
        <p className="book-copies">{book.totalCopies} copies available</p>
      </div>
    </Link>
  );
}

export default BookCard;