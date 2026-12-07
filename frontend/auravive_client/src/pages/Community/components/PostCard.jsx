import React, { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import {
  ChatBubbleLeftIcon,
  FlagIcon,
  HeartIcon,
  TrashIcon,
  UserCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

const timeAgo = (value) => {
  if (!value) return '';

  try {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return '';
  }
};

const Avatar = ({ src, name, size = 'w-10 h-10' }) => (
  <div
    className={`${size} rounded-full bg-gradient-to-r from-indigo-100 to-purple-100 flex items-center justify-center flex-shrink-0 overflow-hidden`}
  >
    {src ? (
      <img src={src} alt={name || 'Member'} className={`${size} object-cover`} />
    ) : (
      <UserCircleIcon className="w-6 h-6 text-indigo-600" />
    )}
  </div>
);

const PostCard = ({ post, user, onLike, onComment, onDelete, onReport }) => {
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);

  const comments = Array.isArray(post.comments) ? post.comments : [];
  const isOwner = Boolean(user) && user.id === post.user;
  const memberName = post.user_name || 'Member';

  const submitComment = async (event) => {
    event.preventDefault();

    const text = comment.trim();

    if (!text || sending) return;

    setSending(true);

    try {
      const result = await onComment(text);

      // Keep the words if the page reports that sending failed.
      if (result !== false) {
        setComment('');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <article className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-5">
      {/* Author */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center space-x-3 min-w-0">
          <Avatar src={post.user_avatar} name={memberName} />
          <div className="min-w-0">
            <p className="font-medium text-gray-900 truncate">{memberName}</p>
            <p className="text-xs text-gray-500">{timeAgo(post.created_at)}</p>
          </div>
        </div>

        <div className="flex items-center space-x-1 flex-shrink-0">
          {isOwner ? (
            <button
              type="button"
              onClick={onDelete}
              aria-label="Delete this post"
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <TrashIcon className="w-5 h-5" />
            </button>
          ) : (
            onReport && (
              <button
                type="button"
                onClick={onReport}
                aria-label="Report this post"
                className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
              >
                <FlagIcon className="w-5 h-5" />
              </button>
            )
          )}
        </div>
      </div>

      {/* Text */}
      <p className="mt-3 text-gray-800 whitespace-pre-wrap break-words">
        {post.content}
      </p>

      {/* Photo */}
      {post.image && (
        <button
          type="button"
          onClick={() => setPhotoOpen(true)}
          aria-label="View photo full size"
          className="mt-3 block w-full"
        >
          <img
            src={post.image}
            alt={`Photo shared by ${memberName}`}
            loading="lazy"
            className="w-full max-h-[520px] object-cover rounded-xl"
          />
        </button>
      )}

      {/* Video */}
      {post.video && (
        <video
          src={post.video}
          controls
          playsInline
          preload="metadata"
          className="mt-3 w-full max-h-[480px] rounded-xl bg-black"
        />
      )}

      {/* Actions */}
      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center space-x-5">
        <button
          type="button"
          onClick={onLike}
          aria-pressed={Boolean(post.is_liked)}
          className="flex items-center space-x-1.5 text-sm text-gray-600 hover:text-rose-600 transition-colors"
        >
          {post.is_liked ? (
            <HeartSolidIcon className="w-5 h-5 text-rose-500" />
          ) : (
            <HeartIcon className="w-5 h-5" />
          )}
          <span>{post.likes_count || 0}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowComments((open) => !open)}
          aria-expanded={showComments}
          className="flex items-center space-x-1.5 text-sm text-gray-600 hover:text-indigo-600 transition-colors"
        >
          <ChatBubbleLeftIcon className="w-5 h-5" />
          <span>{comments.length}</span>
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="mt-3 space-y-3">
          {comments.length === 0 && (
            <p className="text-sm text-gray-500">
              No comments yet. Be the first to say something kind.
            </p>
          )}

          {comments.map((item) => (
            <div key={item.id} className="flex items-start space-x-2">
              <Avatar src={item.user_avatar} name={item.user_name} size="w-8 h-8" />
              <div className="bg-gray-50 rounded-xl px-3 py-2 min-w-0">
                <p className="text-xs font-medium text-gray-700">
                  {item.user_name || 'Member'}{' '}
                  <span className="font-normal text-gray-500">
                    {timeAgo(item.created_at)}
                  </span>
                </p>
                <p className="text-sm text-gray-800 whitespace-pre-wrap break-words">
                  {item.content}
                </p>
              </div>
            </div>
          ))}

          <form onSubmit={submitComment} className="flex items-end space-x-2">
            <label htmlFor={`comment-${post.id}`} className="sr-only">
              Write a comment
            </label>
            <textarea
              id={`comment-${post.id}`}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={1}
              maxLength={1000}
              placeholder="Write a comment..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            />
            <button
              type="submit"
              disabled={!comment.trim() || sending}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {sending ? 'Sending...' : 'Send'}
            </button>
          </form>
        </div>
      )}

      {/* Full-size photo */}
      {photoOpen && post.image && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Photo"
          onClick={() => setPhotoOpen(false)}
        >
          <button
            type="button"
            onClick={() => setPhotoOpen(false)}
            aria-label="Close photo"
            className="absolute top-4 right-4 p-2 bg-white/20 text-white rounded-full hover:bg-white/30"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
          <img
            src={post.image}
            alt={`Photo shared by ${memberName}`}
            className="max-h-full max-w-full object-contain"
          />
        </div>
      )}
    </article>
  );
};

export default PostCard;