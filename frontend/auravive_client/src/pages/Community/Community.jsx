import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import communityService from '../../services/communityService';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../../utils/apiErrors';
import {
  UsersIcon,
  ArrowPathIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  PhotoIcon,
  VideoCameraIcon,
  HashtagIcon,
  UserGroupIcon,
  SparklesIcon,
  FireIcon,
  UserCircleIcon,
  ShieldCheckIcon,
  LifebuoyIcon,
  StarIcon,
} from '@heroicons/react/24/outline';
import PostCard from './components/PostCard';
import PostForm from './components/PostForm';
import SupportCircleList from './components/SupportCircleList';
import TrendingTopics from './components/TrendingTopics';

const Community = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [circles, setCircles] = useState([]);
  const [postCount, setPostCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showPostForm, setShowPostForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [view, setView] = useState('feed');

  // Wait until the person stops typing before searching.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const loadPosts = useCallback(
    async (pageNumber) => {
      try {
        const response = await communityService.getPosts({
          page: pageNumber,
          search: debouncedSearch || undefined,
        });

        const list = Array.isArray(response) ? response : response.results || [];

        setPosts((previous) =>
          pageNumber === 1 ? list : [...previous, ...list]
        );
        setHasMore(Boolean(response.next));
        setPostCount(
          typeof response.count === 'number' ? response.count : list.length
        );
        setPage(pageNumber);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Could not load posts.'));
      }
    },
    [debouncedSearch]
  );

  const loadCircles = useCallback(async () => {
    try {
      const data = await communityService.getAllCircles();
      // Safety guard: ensure we always store an array, never null/undefined/object
      const safeData = Array.isArray(data) ? data : (data?.results ?? []);
      setCircles(safeData);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not load support circles.'));
      setCircles([]); // Fallback to empty array so the page doesn't crash
    }
  }, []);

  useEffect(() => {
    loadCircles();
  }, [loadCircles]);

  useEffect(() => {
    loadPosts(1).finally(() => setLoading(false));
  }, [loadPosts]);

  const handleLoadMore = async () => {
    setLoadingMore(true);
    await loadPosts(page + 1);
    setLoadingMore(false);
  };

  const handleLike = async (postId) => {
    try {
      const response = await communityService.likePost(postId);
      setPosts((previous) =>
        previous.map((post) =>
          post.id === postId
            ? { ...post, likes_count: response.likes_count, is_liked: response.liked }
            : post
        )
      );
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not like this post.'));
    }
  };

  const handleComment = async (postId, content) => {
    try {
      const response = await communityService.commentOnPost(postId, content);
      setPosts((previous) =>
        previous.map((post) =>
          post.id === postId
            ? { ...post, comments: [...(post.comments || []), response] }
            : post
        )
      );
      toast.success('Comment added.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not add your comment.'));
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await communityService.deletePost(postId);
      setPosts((previous) => previous.filter((post) => post.id !== postId));
      setPostCount((count) => Math.max(0, count - 1));
      toast.success('Post deleted.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete this post.'));
    }
  };

  const handleReportPost = async (postId) => {
    if (
      !window.confirm(
        'Report this post to the moderators? It will be hidden while it is reviewed.'
      )
    ) {
      return;
    }

    try {
      await communityService.reportPost(postId);
      setPosts((previous) => previous.filter((post) => post.id !== postId));
      toast.success('Thank you. The post was sent for review.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not report this post.'));
    }
  };

  const handleJoinCircle = async (circleId) => {
    try {
      const response = await communityService.joinCircle(circleId);
      setCircles((previous) =>
        previous.map((circle) =>
          circle.id === circleId
            ? {
                ...circle,
                is_member: true,
                members_count: response.members_count ?? circle.members_count,
              }
            : circle
        )
      );
      toast.success('You joined the support circle.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not join the circle.'));
    }
  };

  const handleLeaveCircle = async (circleId) => {
    try {
      const response = await communityService.leaveCircle(circleId);
      setCircles((previous) =>
        previous.map((circle) =>
          circle.id === circleId
            ? {
                ...circle,
                is_member: false,
                members_count: response.members_count ?? circle.members_count,
              }
            : circle
        )
      );
      toast.success('You left the support circle.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not leave the circle.'));
    }
  };

  const tabClass = (name) =>
    `flex-1 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all ${
      view === name
        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
        : 'text-gray-600 hover:bg-gray-50'
    }`;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]" role="status">
        <div className="text-center">
          <ArrowPathIcon className="w-12 h-12 text-indigo-600 animate-spin mx-auto" />
          <p className="mt-4 text-gray-500">Loading community...</p>
        </div>
      </div>
    );
  }

  // Safety guard: always work with arrays
  const safeCircles = Array.isArray(circles) ? circles : [];
  const safePosts = Array.isArray(posts) ? posts : [];

  const popularCircles = [...safeCircles]
    .sort((a, b) => (b.members_count || 0) - (a.members_count || 0))
    .slice(0, 5);

  const totalMemberships = safeCircles.reduce(
    (sum, circle) => sum + (circle.members_count || 0),
    0
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Feed - Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl p-6 text-white">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold">Community</h1>
                <p className="text-indigo-100">Connect, share & support each other</p>
              </div>
              <Link
                to="/get-help"
                className="px-3 py-2 bg-white/20 backdrop-blur-sm text-white rounded-lg hover:bg-white/30 transition-colors flex items-center space-x-2 text-sm border border-white/20 flex-shrink-0"
              >
                <LifebuoyIcon className="w-4 h-4" />
                <span>Need urgent help?</span>
              </Link>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-white/20">
              <div>
                <p className="text-indigo-100 text-sm">Community Posts</p>
                <p className="text-xl font-bold">{postCount}</p>
              </div>
              <div>
                <p className="text-indigo-100 text-sm">Support Circles</p>
                <p className="text-xl font-bold">{safeCircles.length}</p>
              </div>
              <div>
                <p className="text-indigo-100 text-sm">Circle Memberships</p>
                <p className="text-xl font-bold">{totalMemberships}</p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-1 flex" role="tablist">
            <button type="button" role="tab" aria-selected={view === 'feed'} onClick={() => setView('feed')} className={tabClass('feed')}>
              <SparklesIcon className="w-4 h-4 inline mr-2" />
              Feed
            </button>
            <button type="button" role="tab" aria-selected={view === 'circles'} onClick={() => setView('circles')} className={tabClass('circles')}>
              <UserGroupIcon className="w-4 h-4 inline mr-2" />
              Support Circles
            </button>
            <button type="button" role="tab" aria-selected={view === 'trending'} onClick={() => setView('trending')} className={tabClass('trending')}>
              <FireIcon className="w-4 h-4 inline mr-2" />
              Trending
            </button>
          </div>

          {/* Create Post Button */}
          <button
            type="button"
            onClick={() => setShowPostForm(true)}
            className="w-full bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-all flex items-center space-x-3 group"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-100 to-purple-100 flex items-center justify-center flex-shrink-0">
              {user?.profile_picture ? (
                <img
                  src={user.profile_picture}
                  alt={user.first_name || 'You'}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <UserCircleIcon className="w-6 h-6 text-indigo-600" />
              )}
            </div>
            <span className="text-gray-500 group-hover:text-gray-700 transition-colors flex-1 text-left">
              What's on your mind, {user?.first_name || 'friend'}?
            </span>
            <div className="flex items-center space-x-2 text-gray-400" aria-hidden="true">
              <PhotoIcon className="w-5 h-5" />
              <VideoCameraIcon className="w-5 h-5" />
              <HashtagIcon className="w-5 h-5" />
            </div>
          </button>

          {/* Search */}
          {view === 'feed' && (
            <div className="relative">
              <label htmlFor="post-search" className="sr-only">
                Search posts
              </label>
              <input
                id="post-search"
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search posts..."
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
          )}

          {/* Content */}
          {view === 'feed' ? (
            <div className="space-y-4">
              {safePosts.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="w-24 h-24 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <UsersIcon className="w-12 h-12 text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {debouncedSearch ? 'No posts found' : 'No posts yet'}
                    </h3>
                    <p className="text-gray-500">
                      {debouncedSearch
                        ? 'Try a different search.'
                        : 'Be the first to share something with the community.'}
                    </p>
                    {!debouncedSearch && (
                      <button
                        type="button"
                        onClick={() => setShowPostForm(true)}
                        className="mt-4 px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-colors"
                      >
                        Create the first post
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {safePosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      user={user}
                      onLike={() => handleLike(post.id)}
                      onComment={(content) => handleComment(post.id, content)}
                      onDelete={() => handleDeletePost(post.id)}
                      onReport={() => handleReportPost(post.id)}
                    />
                  ))}

                  {hasMore && (
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                        className="px-6 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                      >
                        {loadingMore ? 'Loading...' : 'Load more posts'}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : view === 'circles' ? (
            <SupportCircleList
              circles={safeCircles}
              onJoin={handleJoinCircle}
              onLeave={handleLeaveCircle}
            />
          ) : (
            <TrendingTopics posts={safePosts} />
          )}
        </div>

        {/* Right Sidebar */}
        <div className="hidden lg:block space-y-6">
          {popularCircles.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 flex items-center">
                  <UserGroupIcon className="w-4 h-4 mr-2 text-purple-500" />
                  Popular Circles
                </h3>
                <button
                  type="button"
                  onClick={() => setView('circles')}
                  className="text-xs text-indigo-600 hover:text-indigo-700"
                >
                  View all
                </button>
              </div>
              <div className="space-y-2">
                {popularCircles.map((circle) => (
                  <div
                    key={circle.id}
                    className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <div className="flex items-center space-x-2 min-w-0">
                      <StarIcon className="w-4 h-4 text-amber-500 flex-shrink-0" />
                      <span className="text-sm text-gray-700 truncate">{circle.name}</span>
                    </div>
                    <span className="text-xs text-gray-500 flex-shrink-0">
                      {circle.members_count || 0}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Community Guidelines */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100">
            <div className="flex items-start space-x-3">
              <ShieldCheckIcon className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-gray-900 text-sm">Community Guidelines</h4>
                <p className="text-xs text-gray-600 mt-1">
                  Be kind, respect privacy, and support each other. Report any
                  inappropriate content. If someone may be in danger, encourage
                  them to call 999 or 112.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Post Form Modal */}
      {showPostForm && (
        <PostForm
          onClose={() => setShowPostForm(false)}
          onSave={async (data) => {
            try {
              const newPost = await communityService.createPost(data);
              setPosts((previous) => [newPost, ...previous]);
              setPostCount((count) => count + 1);
              toast.success('Post created.');
              setShowPostForm(false);
            } catch (error) {
              toast.error(getErrorMessage(error, 'Could not create your post.'));
            }
          }}
        />
      )}
    </div>
  );
};

export default Community;