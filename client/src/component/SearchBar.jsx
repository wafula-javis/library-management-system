import { useState, useEffect, useRef } from 'react';

function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      onSearch(value);
    }, 400);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [value, onSearch]);

  return (
    <input
      type="text"
      placeholder="Search by title or author..."
      value={value}
      onChange={(e) => setValue(e.target.value)}
      className="search-bar"
      aria-label="Search books"
    />
  );
}

export default SearchBar;