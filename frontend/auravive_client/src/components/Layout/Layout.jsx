import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HomeIcon,
  ChatBubbleLeftIcon,
  BookOpenIcon,
  ChartBarIcon,
  SparklesIcon,
  UsersIcon,
  AcademicCapIcon,
  HeartIcon,
  LifebuoyIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  CreditCardIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';
import Footer from '../Footer/Footer';

const mainNavigation = [
  { name: 'Dashboard', path: '/dashboard', icon: HomeIcon },
  { name: 'AI Companion', path: '/ai-companion', icon: ChatBubbleLeftIcon },
  { name: 'My Journey', path: '/journey', icon: BookOpenIcon },
  { name: 'Mood Tracking', path: '/mood-tracking', icon: ChartBarIcon },
  { name: 'Mindfulness', path: '/mindfulness', icon: SparklesIcon },
  { name: 'Resources', path: '/resources', icon: HeartIcon },
  { name: 'Courses', path: '/courses', icon: AcademicCapIcon },
  { name: 'Community', path: '/community', icon: UsersIcon },
  { name: 'Get Help', path: '/get-help', icon: LifebuoyIcon },
];

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // The app is light-only for now, so make sure no dark class is left over.
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
        <PublicNavbar />
        <main className="pt-16">
          <Outlet />
        </main>
        <Footer />
      </div>
    );
  }

  const displayName =
    [user.first_name, user.last_name].filter(Boolean).join(' ') ||
    user.username ||
    'User';

  return (
    <div className="min-h-screen">
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
        {/* Mobile Sidebar Toggle */}
        <div className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            className="p-2 rounded-xl hover:bg-gray-100/50 transition-colors"
          >
            <Bars3Icon className="w-6 h-6 text-gray-700" />
          </button>
          <Link to="/dashboard" className="text-xl font-bold">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Auravive
            </span>
          </Link>
          <Link
            to="/profile"
            aria-label="Your profile"
            className="w-9 h-9 rounded-full bg-gradient-to-r from-indigo-100 to-purple-100 flex items-center justify-center border-2 border-indigo-200"
          >
            <UserCircleIcon className="w-6 h-6 text-indigo-600" />
          </Link>
        </div>

        {/* Dark backdrop behind the phone menu: tap it to close the menu */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 z-40 bg-black/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar */}
        <div
          className={`fixed inset-y-0 left-0 z-50 w-72 bg-white/95 backdrop-blur-xl border-r border-gray-200/50 transform transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0`}
        >
          <div className="flex flex-col h-full">
            {/* Brand */}
            <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200/50">
              <Link to="/dashboard" className="flex items-center space-x-2">
                <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Auravive
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
                className="lg:hidden p-2 rounded-xl hover:bg-gray-100/50 transition-colors"
              >
                <XMarkIcon className="w-6 h-6 text-gray-700" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 overflow-y-auto" aria-label="Main">
              <ul className="space-y-1">
                {mainNavigation.map((item) => (
                  <li key={item.name}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `group flex items-center px-4 py-3 rounded-xl transition-all ${
                          isActive
                            ? 'bg-gradient-to-r from-indigo-500/10 to-purple-500/10 text-indigo-600 border border-indigo-200/50 shadow-sm'
                            : 'text-gray-700 hover:bg-gray-100/50 hover:text-gray-900'
                        }`
                      }
                      onClick={() => setSidebarOpen(false)}
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon
                            className={`w-5 h-5 mr-3 transition-colors ${
                              isActive
                                ? 'text-indigo-500'
                                : 'text-gray-400 group-hover:text-gray-600'
                            }`}
                          />
                          <span className="font-medium">{item.name}</span>
                          {isActive && (
                            <motion.div
                              layoutId="active-indicator"
                              className="ml-auto w-1.5 h-8 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"
                            />
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>

              {/* Divider */}
              <div className="my-4 border-t border-gray-200/50"></div>

              {/* Additional Links */}
              <div className="space-y-1">
                <Link
                  to="/profile"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100/50 transition-all"
                >
                  <UserCircleIcon className="w-5 h-5 mr-3 text-gray-400" />
                  <span className="font-medium">Profile</span>
                </Link>
                {user.plan_type === 'free' && (
                  <Link
                    to="/pricing"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center px-4 py-3 rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200/50 text-amber-700 hover:from-amber-100 hover:to-yellow-100 transition-all"
                  >
                    <CreditCardIcon className="w-5 h-5 mr-3 text-amber-500" />
                    <span className="font-medium">Upgrade to Premium</span>
                    <span
                      className="ml-auto text-xs bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-2 py-0.5 rounded-full"
                      aria-hidden="true"
                    >
                      {'\u{1F31F}'}
                    </span>
                  </Link>
                )}
              </div>
            </nav>

            {/* User Profile & Logout */}
            <div className="border-t border-gray-200/50 p-4">
              <div className="flex items-center mb-3 p-2 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-100 to-purple-100 flex items-center justify-center flex-shrink-0 border-2 border-indigo-200">
                  {user?.profile_picture ? (
                    <img
                      src={user.profile_picture}
                      alt={displayName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <UserCircleIcon className="w-7 h-7 text-indigo-600" />
                  )}
                </div>
                <div className="ml-3 flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {displayName}
                  </p>
                  <div className="flex items-center">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        user?.plan_type === 'premium'
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {user?.plan_type === 'premium' ? 'Premium' : 'Free Plan'}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors"
              >
                <ArrowRightOnRectangleIcon className="w-5 h-5 mr-3" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:ml-72 flex-1 min-h-screen flex flex-col min-w-0">
          <div className="pt-16 lg:pt-0 flex-1">
            <main className="p-4 md:p-6">
              <Outlet />
            </main>
          </div>
          <Footer />
        </div>
      </div>
    </div>
  );
};

// Public Navbar Component
const PublicNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Auravive
            </span>
            <span className="hidden sm:inline text-xs bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-2 py-0.5 rounded-full">
              Mental Wellness
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/about" className="text-gray-600 hover:text-indigo-600 transition-colors font-medium">
              About
            </Link>
            <Link to="/pricing" className="text-gray-600 hover:text-indigo-600 transition-colors font-medium">
              Pricing
            </Link>
            <Link to="/help" className="text-gray-600 hover:text-indigo-600 transition-colors font-medium">
              Get Help
            </Link>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-4 py-2 text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-medium shadow-lg shadow-indigo-200/50"
            >
              Get Started
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-2 rounded-xl hover:bg-gray-100/50 transition-colors"
          >
            {mobileMenuOpen ? (
              <XMarkIcon className="w-6 h-6 text-gray-700" />
            ) : (
              <Bars3Icon className="w-6 h-6 text-gray-700" />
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
          className="md:hidden bg-white/95 backdrop-blur-xl border-t border-gray-200/50 py-4 px-4"
        >
          <div className="space-y-3">
            <Link to="/about" className="block text-gray-600 hover:text-indigo-600">About</Link>
            <Link to="/pricing" className="block text-gray-600 hover:text-indigo-600">Pricing</Link>
            <Link to="/help" className="block text-gray-600 hover:text-indigo-600">Get Help</Link>
            <div className="flex flex-col space-y-2 pt-2 border-t border-gray-200/50">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full py-2 text-indigo-600 font-medium hover:bg-indigo-50 rounded-xl transition-colors"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="w-full py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 font-medium transition-all"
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

export default Layout;