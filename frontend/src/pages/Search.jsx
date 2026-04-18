import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import MatchCard from '../components/MatchCard';
import { Search as SearchIcon, UserPlus } from 'lucide-react';

const Search = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim()) {
        fetchUsers(query);
      } else {
        setSuggestions([]);
        setResults([]);
        setShowDropdown(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchUsers = async (searchTerm) => {
    setLoading(true);
    try {
      const res = await api.get(`/users/search?skill=${encodeURIComponent(searchTerm)}`);
      setSuggestions(res.data.slice(0, 5));
      setResults(res.data);
      if (res.data.length > 0) setShowDropdown(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      fetchUsers(query);
      setShowDropdown(false);
    }
  };

  const handleSendRequest = async (receiverId) => {
    try {
      await api.post('/requests', { receiverId });
    } catch (err) {
      alert(err.response?.data?.message || 'Error sending request');
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up">
      <div className="mb-8 text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">Find Skill Partners</h1>
        <p className="text-gray-600 dark:text-gray-400">Search for users by name or the skills they have.</p>
        
        <form onSubmit={handleSearch} className="mt-6 flex gap-2 relative" ref={dropdownRef}>
          <div className="relative flex-grow text-left">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500">
              <SearchIcon size={20} />
            </div>
            <input 
              type="text" 
              value={query} 
              onChange={(e) => {
                setQuery(e.target.value);
                setShowDropdown(true);
              }} 
              onFocus={() => { if(suggestions.length > 0) setShowDropdown(true); }}
              placeholder="Search e.g. React, Python, Marketing..." 
              className="input-field pl-12 h-14 text-lg rounded-xl w-full"
            />
            
            {showDropdown && suggestions.length > 0 && (
              <ul className="absolute z-20 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl mt-2 shadow-xl max-h-60 overflow-auto">
                {suggestions.map(user => (
                  <li 
                    key={user._id} 
                    className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-gray-800 dark:text-gray-200 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-0"
                    onClick={() => {
                      setQuery(user.name);
                      setResults([user]);
                      setShowDropdown(false);
                    }}
                  >
                    <div className="font-semibold text-brand">{user.name}</div>
                    <div className="text-xs text-gray-500 mt-1 line-clamp-1">
                      <span className="font-medium text-gray-700 dark:text-gray-300">Skills:</span> {user.skillsHave.join(', ')}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="submit" disabled={loading} className="btn-primary h-14 px-8 rounded-xl font-bold shadow-md whitespace-nowrap">
            {loading ? '...' : 'Search'}
          </button>
        </form>
      </div>

      <div>
        {results.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map(user => (
              <MatchCard 
                key={user._id} 
                user={user} 
                onAction={handleSendRequest}
                actionIcon={<UserPlus size={16} />}
              />
            ))}
          </div>
        ) : (
          !loading && query && (
             <div className="glass-card p-12 text-center text-gray-500 dark:text-gray-400">
               No users found matching "{query}". Try a different skill.
             </div>
          )
        )}
      </div>
    </div>
  );
};

export default Search;
