import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

const ReadingListContext = createContext(null);

const STORAGE_KEY = 'library_reading_list';

const initialState = {
  books: [],
};

function loadFromStorage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed.books)) {
        return { books: parsed.books };
      }
    }
  } catch (e) {
    console.error('Failed to load reading list from localStorage', e);
  }
  return initialState;
}

function saveToStorage(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save reading list to localStorage', e);
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const exists = state.books.some((b) => b.id === action.payload.id);
      if (exists) return state;
      return { books: [...state.books, action.payload] };
    }
    case 'REMOVE_BOOK': {
      return { books: state.books.filter((b) => b.id !== action.payload) };
    }
    case 'CLEAR_LIST': {
      return { books: [] };
    }
    case 'SET_LIST': {
      return { books: action.payload };
    }
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [state, dispatch] = useReducer(readingListReducer, undefined, loadFromStorage);

  useEffect(() => {
    saveToStorage(state);
  }, [state]);

  const addBook = useCallback((book) => {
    dispatch({ type: 'ADD_BOOK', payload: book });
  }, []);

  const removeBook = useCallback((id) => {
    dispatch({ type: 'REMOVE_BOOK', payload: id });
  }, []);

  const clearList = useCallback(() => {
    dispatch({ type: 'CLEAR_LIST' });
  }, []);

  const setList = useCallback((books) => {
    dispatch({ type: 'SET_LIST', payload: books });
  }, []);

  return (
    <ReadingListContext.Provider
      value={{ books: state.books, addBook, removeBook, clearList, setList }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}

export default ReadingListContext;