<<<<<<< HEAD
// Header.jsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import * as Icons from 'lucide-react';

export default function Header() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const wrapperRef = useRef(null);
  
  // ✅ Safely get context values with fallbacks
  let context;
  try {
    context = useApp();
  } catch (error) {
    console.error('Header: Error using useApp:', error);
    // Provide fallback values if context fails
    context = {
      searchQuery: '',
      searchResults: [],
      searchOpen: false,
      sidebarCollapsed: false,
      dispatch: () => console.warn('dispatch not available'),
    };
  }
  
  const { 
    searchQuery = '', 
    searchResults = [], 
    searchOpen = false, 
    dispatch, 
    sidebarCollapsed = false 
  } = context;
  
  const [localQuery, setLocalQuery] = useState(searchQuery || '');

  // ✅ Safely ensure dispatch is a function
  const safeDispatch = (action) => {
    if (typeof dispatch === 'function') {
      dispatch(action);
    } else {
      console.warn('dispatch is not a function, action ignored:', action);
    }
  };

  // ✅ Ensure searchResults is always an array
  const results = Array.isArray(searchResults) ? searchResults : [];

  useEffect(() => {
    const timer = setTimeout(() => {
      safeDispatch({ type: 'SET_SEARCH_QUERY', payload: localQuery });
    }, 300);
    return () => clearTimeout(timer);
  }, [localQuery]);

  useEffect(() => {
    if (localQuery.length >= 2) {
      safeDispatch({ type: 'SET_SEARCH_QUERY', payload: localQuery });
    }
  }, [localQuery]);

  // Click outside = close
  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        safeDispatch({ type: 'SET_SEARCH_OPEN', payload: false });
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleResultClick = (result) => {
    safeDispatch({ type: 'SET_SEARCH_OPEN', payload: false });
    setLocalQuery('');
    if (result._type === 'team') navigate(`/teams/${result._id}`);
    else if (result._type === 'intern') navigate(`/interns/${result._id}`);
    else if (result._type === 'project') navigate('/projects');
  };

  // Safe toggle sidebar
  const toggleSidebar = () => {
    safeDispatch({ type: 'TOGGLE_SIDEBAR' });
  };

  // Safe clear search
  const clearSearch = () => {
    setLocalQuery('');
    safeDispatch({ type: 'SET_SEARCH_RESULTS', payload: [] });
  };

  return (
    <header
      className="h-16 bg-dark-900/60 backdrop-blur-xl border-b border-dark-700/50 flex items-center px-6 gap-4 sticky top-0 z-30"
      style={{ marginLeft: sidebarCollapsed ? 72 : 260 }}
    >
      {/* Mobile menu */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden p-2 rounded-xl hover:bg-dark-800 text-dark-400 hover:text-white transition-colors"
      >
        <Icons.Menu className="w-5 h-5" />
      </button>

      {/* Search bar */}
      <div ref={wrapperRef} className="relative flex-1 max-w-xl">
        <div className="relative">
          <Icons.Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
          <input
            ref={inputRef}
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            onFocus={() => {
              if (results.length > 0) {
                safeDispatch({ type: 'SET_SEARCH_OPEN', payload: true });
              }
            }}
            placeholder="Search teams, interns, projects..."
            className="input-dark pl-10 pr-4 py-2"
          />
          {localQuery && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-white"
            >
              <Icons.X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Search results */}
        <AnimatePresence>
          {searchOpen && results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full mt-2 w-full glass-card p-2 max-h-96 overflow-y-auto"
            >
              {results.map((result, i) => {
                const Icon = result._type === 'team' ? Icons.Users
                  : result._type === 'intern' ? Icons.GraduationCap
                  : Icons.FolderKanban;
                const label = result._type === 'team' ? result.name
                  : result._type === 'intern' ? result.fullName
                  : result.name;

                return (
                  <button
                    key={`${result._type}-${result._id}-${i}`}
                    onClick={() => handleResultClick(result)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-dark-700/50 transition-colors text-left"
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
                      ${result._type === 'team' ? 'bg-accent/10 text-accent' :
                        result._type === 'intern' ? 'bg-emerald-500/10 text-emerald-400' :
                        'bg-amber-500/10 text-amber-400'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-white truncate">{label}</p>
                      <p className="text-xs text-dark-500 capitalize">{result._type}</p>
                    </div>
                    <Icons.ArrowUpRight className="w-3.5 h-3.5 text-dark-600" />
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
          <Icons.User className="w-4 h-4 text-accent" />
        </div>
      </div>
    </header>
  );
=======
// Header.jsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import * as Icons from 'lucide-react';

export default function Header() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const wrapperRef = useRef(null);
  
  // ✅ Safely get context values with fallbacks
  let context;
  try {
    context = useApp();
  } catch (error) {
    console.error('Header: Error using useApp:', error);
    // Provide fallback values if context fails
    context = {
      searchQuery: '',
      searchResults: [],
      searchOpen: false,
      sidebarCollapsed: false,
      dispatch: () => console.warn('dispatch not available'),
    };
  }
  
  const { 
    searchQuery = '', 
    searchResults = [], 
    searchOpen = false, 
    dispatch, 
    sidebarCollapsed = false 
  } = context;
  
  const [localQuery, setLocalQuery] = useState(searchQuery || '');

  // ✅ Safely ensure dispatch is a function
  const safeDispatch = (action) => {
    if (typeof dispatch === 'function') {
      dispatch(action);
    } else {
      console.warn('dispatch is not a function, action ignored:', action);
    }
  };

  // ✅ Ensure searchResults is always an array
  const results = Array.isArray(searchResults) ? searchResults : [];

  useEffect(() => {
    const timer = setTimeout(() => {
      safeDispatch({ type: 'SET_SEARCH_QUERY', payload: localQuery });
    }, 300);
    return () => clearTimeout(timer);
  }, [localQuery]);

  useEffect(() => {
    if (localQuery.length >= 2) {
      safeDispatch({ type: 'SET_SEARCH_QUERY', payload: localQuery });
    }
  }, [localQuery]);

  // Click outside = close
  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        safeDispatch({ type: 'SET_SEARCH_OPEN', payload: false });
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleResultClick = (result) => {
    safeDispatch({ type: 'SET_SEARCH_OPEN', payload: false });
    setLocalQuery('');
    if (result._type === 'team') navigate(`/teams/${result._id}`);
    else if (result._type === 'intern') navigate(`/interns/${result._id}`);
    else if (result._type === 'project') navigate('/projects');
  };

  // Safe toggle sidebar
  const toggleSidebar = () => {
    safeDispatch({ type: 'TOGGLE_SIDEBAR' });
  };

  // Safe clear search
  const clearSearch = () => {
    setLocalQuery('');
    safeDispatch({ type: 'SET_SEARCH_RESULTS', payload: [] });
  };

  return (
    <header
      className="h-16 bg-dark-900/60 backdrop-blur-xl border-b border-dark-700/50 flex items-center px-6 gap-4 sticky top-0 z-30"
      style={{ marginLeft: sidebarCollapsed ? 72 : 260 }}
    >
      {/* Mobile menu */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden p-2 rounded-xl hover:bg-dark-800 text-dark-400 hover:text-white transition-colors"
      >
        <Icons.Menu className="w-5 h-5" />
      </button>

      {/* Search bar */}
      <div ref={wrapperRef} className="relative flex-1 max-w-xl">
        <div className="relative">
          <Icons.Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
          <input
            ref={inputRef}
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            onFocus={() => {
              if (results.length > 0) {
                safeDispatch({ type: 'SET_SEARCH_OPEN', payload: true });
              }
            }}
            placeholder="Search teams, interns, projects..."
            className="input-dark pl-10 pr-4 py-2"
          />
          {localQuery && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-white"
            >
              <Icons.X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Search results */}
        <AnimatePresence>
          {searchOpen && results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full mt-2 w-full glass-card p-2 max-h-96 overflow-y-auto"
            >
              {results.map((result, i) => {
                const Icon = result._type === 'team' ? Icons.Users
                  : result._type === 'intern' ? Icons.GraduationCap
                  : Icons.FolderKanban;
                const label = result._type === 'team' ? result.name
                  : result._type === 'intern' ? result.fullName
                  : result.name;

                return (
                  <button
                    key={`${result._type}-${result._id}-${i}`}
                    onClick={() => handleResultClick(result)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-dark-700/50 transition-colors text-left"
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
                      ${result._type === 'team' ? 'bg-accent/10 text-accent' :
                        result._type === 'intern' ? 'bg-emerald-500/10 text-emerald-400' :
                        'bg-amber-500/10 text-amber-400'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-white truncate">{label}</p>
                      <p className="text-xs text-dark-500 capitalize">{result._type}</p>
                    </div>
                    <Icons.ArrowUpRight className="w-3.5 h-3.5 text-dark-600" />
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
          <Icons.User className="w-4 h-4 text-accent" />
        </div>
      </div>
    </header>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}