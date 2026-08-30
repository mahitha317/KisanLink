import { SearchIcon } from 'lucide-react';
import { useState } from 'react';

interface SearchBarProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
}

export function SearchBar({
  placeholder = 'Search for agricultural products...',
  onSearch = () => {},
}: SearchBarProps) {
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    onSearch(query);
  };

  return (
    <div data-cmp="SearchBar" className="w-full max-w-2xl mx-auto">
      <div className="relative flex items-center">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full px-6 py-4 pr-14 rounded-xl border border-border bg-white text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary shadow-custom"
        />
        <button
          onClick={handleSearch}
          className="absolute right-3 p-2 bg-primary text-white rounded-lg hover:bg-green-700 transition-colors cursor-pointer"
        >
          <SearchIcon size={20} />
        </button>
      </div>
    </div>
  );
}
