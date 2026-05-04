import React from 'react';
import { Link } from 'react-router-dom';
import { Filter, Youtube } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 mb-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
          <Filter className="text-sky-400 w-8 h-8" />
          <span>Live Chat AI Filter</span>
        </Link>
        
        <div className="flex items-center gap-6">
          <a href="https://youtube.com" target="_blank" rel="noreferrer" className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors">
            <Youtube className="w-5 h-5 text-red-500" />
            <span>YouTube Live</span>
          </a>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
