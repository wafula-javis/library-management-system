import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();

  return (
    <div className="reading-list-page">
      <h1>My Reading List</h1>

      {books.length > 0 && (
        <div className="reading-list-actions">
          <button onClick={clearList} className="clear-btn">Clear All</button>
        </div>
      )}

      {books.length === 0 ? (
        <div className="empty-state">
          <p>Your reading list is empty.</p>
          <Link to="/">Browse the catalog</Link>
        </div>
      ) : (
        <div className="reading-list-items">
          {books.map((book) => (
            <div key={book.id} className="reading-list-item">
              <div className="reading-list-item-info">
                <h3>{book.title}</h3>
                <p>by {book.author} — {book.genre?.name}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link to={`/books/${book.id}`} className="nav-link">View</Link>
                <button onClick={() => removeBook(book.id)} className="remove-btn">Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReadingListPage;