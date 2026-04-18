import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Sun, Moon, LogOut, Code2, Menu, X } from 'lucide-react';

const Navbar = ({ toggleDarkMode, darkMode }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const isActive = (path) => location.pathname === path;

  const NavLink = ({ to, children }) => (
    <Link 
      to={to} 
      className={`transition-colors duration-200 font-medium ${isActive(to) ? 'text-brand' : 'text-gray-600 dark:text-gray-300 hover:text-brand'}`}
    >
      {children}
    </Link>
  );

  return (
    <nav className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2 text-brand">
            <Code2 size={28} />
            <span className="text-2xl font-bold tracking-tight">SkillSwap</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {user && (
              <div className="flex space-x-6 text-sm">
                <NavLink to="/dashboard">Dashboard</NavLink>
                <NavLink to="/search">Search</NavLink>
                <NavLink to="/connections">Connections</NavLink>
                <NavLink to="/messages">Messages</NavLink>
                <NavLink to="/profile">Profile</NavLink>
              </div>
            )}
            <div className="flex items-center space-x-4 border-l border-gray-200 dark:border-gray-700 pl-4">
              <button onClick={toggleDarkMode} className="text-gray-500 dark:text-gray-400 hover:text-amber-500 dark:hover:text-amber-400 transition" aria-label="Toggle Dark Mode">
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              {user && (
                <button onClick={handleLogout} className="flex items-center space-x-1 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition">
                  <LogOut size={18} />
                  <span className="text-sm font-medium">Logout</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
             <button onClick={toggleDarkMode} className="text-gray-500 dark:text-gray-400 mr-4">
               {darkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>
             <button onClick={() => setIsOpen(!isOpen)} className="text-gray-500 dark:text-gray-400 outline-none">
               {isOpen ? <X size={24} /> : <Menu size={24} />}
             </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {isOpen && user && (
        <div className="md:hidden bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 absolute w-full shadow-lg">
          <div className="px-4 pt-2 pb-4 space-y-2">
             <Link to="/dashboard" onClick={() => setIsOpen(false)} className={`block py-2 text-base font-medium ${isActive('/dashboard') ? 'text-brand' : 'text-gray-700 dark:text-gray-200'}`}>Dashboard</Link>
             <Link to="/search" onClick={() => setIsOpen(false)} className={`block py-2 text-base font-medium ${isActive('/search') ? 'text-brand' : 'text-gray-700 dark:text-gray-200'}`}>Search</Link>
             <Link to="/connections" onClick={() => setIsOpen(false)} className={`block py-2 text-base font-medium ${isActive('/connections') ? 'text-brand' : 'text-gray-700 dark:text-gray-200'}`}>Connections</Link>
             <Link to="/messages" onClick={() => setIsOpen(false)} className={`block py-2 text-base font-medium ${isActive('/messages') ? 'text-brand' : 'text-gray-700 dark:text-gray-200'}`}>Messages</Link>
             <Link to="/profile" onClick={() => setIsOpen(false)} className={`block py-2 text-base font-medium ${isActive('/profile') ? 'text-brand' : 'text-gray-700 dark:text-gray-200'}`}>Profile</Link>
             <button onClick={() => { handleLogout(); setIsOpen(false); }} className="block w-full text-left py-2 text-base font-medium text-red-500">Logout</button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
