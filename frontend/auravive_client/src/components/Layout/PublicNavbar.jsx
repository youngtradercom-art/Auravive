import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bars3Icon, XMarkIcon, HeartIcon } from '@heroicons/react/24/outline';

const PublicNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-gray-200/50 dark:border-gray-700/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Auravive
            </span>
            {/* Softer, solid brand color instead of heavy gradient */}
            <span className="hidden sm:inline text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 px-2.5 py-0.5 rounded-full font-medium">
              Mental Wellness
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/about" 
              className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium"
            >
              About
            </Link>
            <Link 
              to="/services" 
              className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium"
            >
              Services
            </Link>
            <Link 
              to="/pricing" 
              className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium"
            >
              Pricing
            </Link>
            <Link 
              to="/faq" 
              className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium"
            >
              FAQ
            </Link>
            <Link 
              to="/contact" 
              className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium"
            >
              Contact
            </Link>
            
            {/* Donate: Outline button with a subtle pink text/icon */}
            <Link
              to="/donate"
              className="px-4 py-2 border border-rose-200 text-rose-500 rounded-xl hover:bg-rose-50 hover:border-rose-300 transition-all font-medium flex items-center gap-1.5"
            >
              <HeartIcon className="w-5 h-5" /> 
              Donate
            </Link>

            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 text-gray-600 dark:text-gray-300 font-medium hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Sign In
            </button>
            
            {/* Solid, trustworthy indigo instead of gradient. Draws the eye properly. */}
            <button
              onClick={() => navigate('/register')}
              className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all font-medium shadow-md shadow-indigo-200/50 dark:shadow-indigo-900/30"
            >
              Get Started
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-gray-100/50 dark:hover:bg-gray-700/50 transition-colors"
          >
            {mobileMenuOpen ? (
              <XMarkIcon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            ) : (
              <Bars3Icon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="md:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-gray-200/50 dark:border-gray-700/50 py-4 px-4 shadow-lg"
        >
          <div className="space-y-4"> 
            <Link 
              to="/about" 
              className="block text-gray-700 dark:text-gray-300 hover:text-indigo-600 font-medium"
            >
              About
            </Link>
            <Link 
              to="/services" 
              className="block text-gray-700 dark:text-gray-300 hover:text-indigo-600 font-medium"
            >
              Services
            </Link>
            <Link 
              to="/pricing" 
              className="block text-gray-700 dark:text-gray-300 hover:text-indigo-600 font-medium"
            >
              Pricing
            </Link>
            <Link 
              to="/faq" 
              className="block text-gray-700 dark:text-gray-300 hover:text-indigo-600 font-medium"
            >
              FAQ
            </Link>
            <Link 
              to="/contact" 
              className="block text-gray-700 dark:text-gray-300 hover:text-indigo-600 font-medium"
            >
              Contact
            </Link>
            
            {/* Mobile Donate matches the new outline style */}
            <Link 
              to="/donate" 
              className="flex items-center gap-2 w-max px-4 py-2 border border-rose-200 text-rose-500 rounded-xl font-medium"
            >
              <HeartIcon className="w-5 h-5" />
              Donate
            </Link>
            
            <div className="flex flex-col space-y-3 pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
              <button
                onClick={() => navigate('/login')}
                className="w-full py-2.5 text-gray-700 dark:text-gray-300 font-medium border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/register')}
                className="w-full py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-medium transition-all shadow-md"
              >
                Get Started
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </nav>
  );
};

export default PublicNavbar;
