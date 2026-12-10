import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ChatBubbleLeftIcon, 
  ChartBarIcon, 
  SparklesIcon,
  BookOpenIcon,
  UsersIcon,
  HeartIcon,
  AcademicCapIcon,
  LifebuoyIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';
import dashboardService from '../../services/dashboard';
import toast from 'react-hot-toast';
import MoodChart from './components/MoodChart';
import GoalCard from './components/GoalCard';
import JournalCard from './components/JournalCard';
import QuickShortcuts from './components/QuickShortcuts';
import CommunityActivity from './components/CommunityActivity';
import WeeklySummary from './components/WeeklySummary';
import AnimatedCards from '../../components/Animations/AnimatedCards';
import AnimatedList from '../../components/Animations/AnimatedList';
import LoadingSpinner from '../../components/Animations/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    moodStats: null,
    recentJournals: [],
    goals: [],
    completedGoals: [],
    mindfulnessSessions: [],
    communityActivity: [],
    reminders: [],
    weeklySummary: null,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [moodStats, recentJournals, goals, completedGoals, mindfulnessSessions, communityActivity] = 
        await Promise.all([
          dashboardService.getMoodStats(),
          dashboardService.getRecentJournals(),
          dashboardService.getGoals(),
          dashboardService.getCompletedGoals(),
          dashboardService.getMindfulnessSessions(),
          dashboardService.getCommunityActivity(),
        ]);

      setDashboardData({
        moodStats,
        recentJournals: recentJournals.results || recentJournals,
        goals: goals.results || goals,
        completedGoals: completedGoals.results || completedGoals,
        mindfulnessSessions: mindfulnessSessions.results || mindfulnessSessions,
        communityActivity: communityActivity.results || communityActivity,
        weeklySummary: generateWeeklySummary(moodStats),
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const generateWeeklySummary = (moodStats) => {
    if (!moodStats) return null;
    return {
      totalMoods: moodStats.total || 0,
      averageMood: moodStats.avg_mood || 0,
      mostCommonMood: moodStats.most_common || 'Good',
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <motion.div 
      className="max-w-7xl mx-auto space-y-6 pb-12"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Welcome back, {user?.full_name || user?.username || 'User'}!
            </h1>
            <p className="text-gray-500 mt-2 text-lg">
              How are you feeling today? Let's continue your wellness journey.
            </p>
          </div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="hidden md:block flex-shrink-0"
          >
            <Link
              to="/mood-tracking"
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200/50"
            >
              Track Your Mood
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Quick Stats Cards */}
      <AnimatedList className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AnimatedCards className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Mood Streak</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{dashboardData.moodStats?.streak || 0}</p>
              <p className="text-xs text-green-600 font-medium mt-0.5">days</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <ChartBarIcon className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </AnimatedCards>

        <AnimatedCards delay={0.1} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Goals</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{dashboardData.goals.length}</p>
              <p className="text-xs text-indigo-600 font-medium mt-0.5">Active</p>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <CheckCircleIcon className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </AnimatedCards>

        <AnimatedCards delay={0.2} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Meditation</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {dashboardData.mindfulnessSessions?.length || 0}
              </p>
              <p className="text-xs text-purple-600 font-medium mt-0.5">Sessions</p>
            </div>
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <SparklesIcon className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </AnimatedCards>

        <AnimatedCards delay={0.3} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Journal</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {dashboardData.recentJournals?.length || 0}
              </p>
              <p className="text-xs text-orange-600 font-medium mt-0.5">Recent entries</p>
            </div>
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <BookOpenIcon className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </AnimatedCards>
      </AnimatedList>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Mood Chart */}
          <AnimatedCards delay={0.2}>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Mood Overview</h2>
                <Link to="/mood-tracking" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                  View all →
                </Link>
              </div>
              <MoodChart data={dashboardData.moodStats?.recent || []} />
            </div>
          </AnimatedCards>

          {/* Goals */}
          <AnimatedCards delay={0.3}>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Active Goals</h2>
                <Link to="/journey" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                  Manage goals →
                </Link>
              </div>
              <div className="space-y-3">
                {dashboardData.goals.length > 0 ? (
                  dashboardData.goals.slice(0, 3).map((goal, index) => (
                    <motion.div
                      key={goal.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * (index + 1) }}
                    >
                      <GoalCard goal={goal} />
                    </motion.div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm py-4">No active goals. Set your first goal!</p>
                )}
              </div>
            </div>
          </AnimatedCards>

          {/* Recent Journal */}
          <AnimatedCards delay={0.4}>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Recent Journal</h2>
                <Link to="/journey" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                  Write new →
                </Link>
              </div>
              <div className="space-y-3">
                {dashboardData.recentJournals.length > 0 ? (
                  dashboardData.recentJournals.slice(0, 3).map((entry, index) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * (index + 1) }}
                    >
                      <JournalCard entry={entry} />
                    </motion.div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm py-4">No journal entries yet.</p>
                )}
              </div>
            </div>
          </AnimatedCards>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Shortcuts */}
          <AnimatedCards delay={0.2}>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Shortcuts</h2>
              <QuickShortcuts />
            </div>
          </AnimatedCards>

          {/* Weekly Summary */}
          <AnimatedCards delay={0.3}>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Weekly Summary</h2>
              <WeeklySummary data={dashboardData.weeklySummary} />
            </div>
          </AnimatedCards>

          {/* Community Activity */}
          <AnimatedCards delay={0.4}>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Community Activity</h2>
                <Link to="/community" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                  Join →
                </Link>
              </div>
              <CommunityActivity posts={dashboardData.communityActivity.slice(0, 2)} />
            </div>
          </AnimatedCards>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
