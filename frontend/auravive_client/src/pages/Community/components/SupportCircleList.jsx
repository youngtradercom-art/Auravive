import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UsersIcon,
  UserPlusIcon,
  UserMinusIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChatBubbleLeftRightIcon,
  SparklesIcon,
  HeartIcon,
  StarIcon,
  GlobeAltIcon,
  HandRaisedIcon,
} from '@heroicons/react/24/outline';

// Only the look of each group. The circles themselves come from the server.
const CATEGORY_STYLES = {
  'Mental Health Support': { Icon: SparklesIcon, color: 'from-blue-100 to-blue-200' },
  Relationships: { Icon: HeartIcon, color: 'from-pink-100 to-pink-200' },
  'Life Challenges': { Icon: StarIcon, color: 'from-orange-100 to-orange-200' },
  'Disability Support': { Icon: GlobeAltIcon, color: 'from-indigo-100 to-indigo-200' },
  'Community Support': { Icon: HandRaisedIcon, color: 'from-teal-100 to-teal-200' },
};

const DEFAULT_STYLE = { Icon: ChatBubbleLeftRightIcon, color: 'from-gray-100 to-gray-200' };

const SupportCircleList = ({ circles = [], onJoin, onLeave }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [collapsed, setCollapsed] = useState({});
  const [busyId, setBusyId] = useState(null);

  const groups = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    const matches = circles.filter(
      (circle) =>
        !term ||
        circle.name.toLowerCase().includes(term) ||
        (circle.description || '').toLowerCase().includes(term)
    );

    const byCategory = new Map();

    matches.forEach((circle) => {
      const key = circle.category || 'Other';

      if (!byCategory.has(key)) {
        byCategory.set(key, []);
      }

      byCategory.get(key).push(circle);
    });

    return Array.from(byCategory.entries());
  }, [circles, searchTerm]);

  const toggleCategory = (category) => {
    setCollapsed((previous) => ({
      ...previous,
      [category]: !previous[category],
    }));
  };

  const handleToggleMembership = async (circle) => {
    if (busyId) return;

    setBusyId(circle.id);

    try {
      if (circle.is_member) {
        await onLeave(circle.id);
      } else {
        await onJoin(circle.id);
      }
    } finally {
      setBusyId(null);
    }
  };

  if (circles.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-24 h-24 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <UsersIcon className="w-12 h-12 text-indigo-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No support circles yet
          </h3>
          <p className="text-gray-500">
            Support circles will appear here soon. Please check back later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative">
        <label htmlFor="circle-search" className="sr-only">
          Search support circles
        </label>
        <input
          id="circle-search"
          type="text"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search support circles..."
          className="w-full px-4 py-3 pl-12 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <MagnifyingGlassIcon className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
        {searchTerm && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSearchTerm('')}
            className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="space-y-4">
        {groups.map(([category, items]) => {
          const style = CATEGORY_STYLES[category] || DEFAULT_STYLE;
          const CategoryIcon = style.Icon;
          const isOpen = !collapsed[category];
          const totalMembers = items.reduce(
            (sum, circle) => sum + (circle.members_count || 0),
            0
          );

          return (
            <div
              key={category}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleCategory(category)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 transition-colors"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <CategoryIcon className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                  <h3 className="font-semibold text-gray-900 truncate">{category}</h3>
                  <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full flex-shrink-0">
                    {items.length} {items.length === 1 ? 'circle' : 'circles'}
                  </span>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  <span className="hidden sm:inline text-xs text-gray-500">
                    {totalMembers} {totalMembers === 1 ? 'member' : 'members'}
                  </span>
                  {isOpen ? (
                    <ChevronDownIcon className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="p-4 space-y-3">
                  {items.map((circle) => {
                    const busy = busyId === circle.id;

                    return (
                      <div
                        key={circle.id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 bg-gray-50 rounded-xl hover:bg-white hover:shadow-md transition-all border border-gray-100"
                      >
                        <div className="flex items-start space-x-3">
                          <div
                            className={`w-12 h-12 flex-shrink-0 rounded-xl bg-gradient-to-r ${style.color} flex items-center justify-center`}
                            aria-hidden="true"
                          >
                            <CategoryIcon className="w-6 h-6 text-gray-700" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-medium text-gray-900">{circle.name}</h4>
                            <p className="text-sm text-gray-500">{circle.description}</p>
                            <span className="flex items-center text-xs text-gray-500 mt-1">
                              <UsersIcon className="w-3 h-3 mr-1" />
                              {circle.members_count || 0}{' '}
                              {circle.members_count === 1 ? 'member' : 'members'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-center">
                          {circle.is_member && (
                            <Link
                              to={`/circles/${circle.id}/chat`}
                              className="px-4 py-2 rounded-lg text-sm font-medium border-2 border-indigo-600 text-indigo-700 hover:bg-indigo-50 flex items-center space-x-1"
                            >
                              <ChatBubbleLeftRightIcon className="w-4 h-4" />
                              <span>Open chat</span>
                            </Link>
                          )}

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleToggleMembership(circle)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-1 disabled:opacity-60 ${
                              circle.is_member
                                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 shadow-md'
                            }`}
                          >
                            {circle.is_member ? (
                              <>
                                <UserMinusIcon className="w-4 h-4" />
                                <span>{busy ? 'Leaving...' : 'Leave'}</span>
                              </>
                            ) : (
                              <>
                                <UserPlusIcon className="w-4 h-4" />
                                <span>{busy ? 'Joining...' : 'Join'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {groups.length === 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No support circles found
          </h3>
          <p className="text-gray-500">Try a different search.</p>
        </div>
      )}
    </div>
  );
};

export default SupportCircleList;