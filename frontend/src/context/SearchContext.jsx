import { createContext, useContext, useState, useCallback } from 'react';
import debounce from 'lodash.debounce';

const SearchContext = createContext();

export const useSearch = () => {
      const context = useContext(SearchContext);
      if (!context) {
            throw new Error('useSearch must be used within a SearchProvider');
      }
      return context;
};

export const SearchProvider = ({ children }) => {
      const [searchQuery, setSearchQuery] = useState('');
      const [debouncedQuery, setDebouncedQuery] = useState('');

      // Create a debounced function to update the debouncedQuery
      const debouncedSetQuery = useCallback(
            debounce((query) => {
                  setDebouncedQuery(query);
            }, 500),
            []
      );

      const handleSearchChange = (query) => {
            setSearchQuery(query);
            debouncedSetQuery(query);
      };

      return (
            <SearchContext.Provider value={{
                  searchQuery,
                  debouncedQuery,
                  setSearchQuery: handleSearchChange
            }}>
                  {children}
            </SearchContext.Provider>
      );
};
