<<<<<<< HEAD
// src/components/layout/TopBar.jsx
import { useState } from 'react';
import { Menu, Search, Bell, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import SearchBar from '../common/SearchBar';

export default function TopBar() {
  const { dispatch, searchQuery, search } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="h-16 bg-dark-900/80 backdrop-blur-xl border-b border-dark-700/50 flex items-center justify-between px-6 sticky top-0 z-30">
      {/* Left: Mobile menu + Search */}
      <div className="flex items-center gap-4">
        {/* Mobile Menu Button */}
        <button
          onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
          className="lg:hidden p-2 rounded-xl text-dark-400 hover:text-white hover:bg-dark-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <div className="hidden sm:block w-72">
          <SearchBar
            value={searchQuery}
            onChange={(val) => {
              search(val);
            }}
            placeholder="Search anything..."
          />
        </div>

        {/* Mobile Search Toggle */}
        <button
          onClick={() => setSearchOpen(!searchOpen)}
          className="sm:hidden p-2 rounded-xl text-dark-400 hover:text-white hover:bg-dark-800 transition-colors"
        >
          <Search className="w-5 h-5" />
        </button>
      </div>

      {/* Right: Notifications + Profile */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button className="relative p-2 rounded-xl text-dark-400 hover:text-white hover:bg-dark-800 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full" />
        </button>

        {/* Profile */}
        <div className="flex items-center gap-3 pl-3 border-l border-dark-700/50">
          <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
            <User className="w-4 h-4 text-accent" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-white">Admin</p>
            <p className="text-[10px] text-dark-400">admin@company.com</p>
          </div>
        </div>
      </div>

      {/* Mobile Search Dropdown */}
      {searchOpen && (
        <div className="sm:hidden absolute top-16 left-0 right-0 p-4 bg-dark-900/95 backdrop-blur-xl border-b border-dark-700/50">
          <SearchBar
            value={searchQuery}
            onChange={(val) => search(val)}
            placeholder="Search anything..."
            autoFocus
          />
        </div>
      )}
    </header>
  );
=======
// src/components/layout/TopBar.jsx
import { useState } from 'react';
import { Menu, Search, Bell, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import SearchBar from '../common/SearchBar';

export default function TopBar() {
  const { dispatch, searchQuery, search } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="h-16 bg-dark-900/80 backdrop-blur-xl border-b border-dark-700/50 flex items-center justify-between px-6 sticky top-0 z-30">
      {/* Left: Mobile menu + Search */}
      <div className="flex items-center gap-4">
        {/* Mobile Menu Button */}
        <button
          onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
          className="lg:hidden p-2 rounded-xl text-dark-400 hover:text-white hover:bg-dark-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <div className="hidden sm:block w-72">
          <SearchBar
            value={searchQuery}
            onChange={(val) => {
              search(val);
            }}
            placeholder="Search anything..."
          />
        </div>

        {/* Mobile Search Toggle */}
        <button
          onClick={() => setSearchOpen(!searchOpen)}
          className="sm:hidden p-2 rounded-xl text-dark-400 hover:text-white hover:bg-dark-800 transition-colors"
        >
          <Search className="w-5 h-5" />
        </button>
      </div>

      {/* Right: Notifications + Profile */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button className="relative p-2 rounded-xl text-dark-400 hover:text-white hover:bg-dark-800 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full" />
        </button>

        {/* Profile */}
        <div className="flex items-center gap-3 pl-3 border-l border-dark-700/50">
          <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
            <User className="w-4 h-4 text-accent" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-white">Admin</p>
            <p className="text-[10px] text-dark-400">admin@company.com</p>
          </div>
        </div>
      </div>

      {/* Mobile Search Dropdown */}
      {searchOpen && (
        <div className="sm:hidden absolute top-16 left-0 right-0 p-4 bg-dark-900/95 backdrop-blur-xl border-b border-dark-700/50">
          <SearchBar
            value={searchQuery}
            onChange={(val) => search(val)}
            placeholder="Search anything..."
            autoFocus
          />
        </div>
      )}
    </header>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}