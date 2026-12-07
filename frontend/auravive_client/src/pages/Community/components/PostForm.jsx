import React, { useEffect, useRef, useState } from 'react';
import {
  XMarkIcon,
  PhotoIcon,
  VideoCameraIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import {
  MAX_VIDEO_MB,
  checkVideo,
  compressImage,
  formatFileSize,
} from '../../../utils/imageTools';

const MAX_LENGTH = 2000;

const PostForm = ({ onClose, onSave }) => {
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null); // { file, preview }
  const [video, setVideo] = useState(null); // { file, preview }
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const imageInput = useRef(null);
  const videoInput = useRef(null);

  // Free the preview when it is replaced or the form closes.
  useEffect(
    () => () => {
      if (image) URL.revokeObjectURL(image.preview);
    },
    [image]
  );

  useEffect(
    () => () => {
      if (video) URL.revokeObjectURL(video.preview);
    },
    [video]
  );

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, submitting]);

  const handleImagePick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    setProcessing(true);

    try {
      const compressed = await compressImage(file);
      setVideo(null);
      setImage({ file: compressed, preview: URL.createObjectURL(compressed) });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleVideoPick = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    const problem = checkVideo(file);

    if (problem) {
      toast.error(problem);
      return;
    }

    setImage(null);
    setVideo({ file, preview: URL.createObjectURL(file) });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const text = content.trim();

    if (!text) {
      toast.error('Please write something to share.');
      return;
    }

    const formData = new FormData();
    formData.append('content', text);

    if (image) formData.append('image', image.file, image.file.name);
    if (video) formData.append('video', video.file, video.file.name);

    setSubmitting(true);

    try {
      await onSave(formData);
    } finally {
      setSubmitting(false);
    }
  };

  const busy = processing || submitting;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create a post"
    >
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Create a post</h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <XMarkIcon className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="post-content" className="sr-only">
              What would you like to share?
            </label>
            <textarea
              id="post-content"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              maxLength={MAX_LENGTH}
              rows={5}
              placeholder="What would you like to share?"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              disabled={submitting}
            />
            <p className="mt-1 text-xs text-gray-500 text-right">
              {content.length}/{MAX_LENGTH}
            </p>
          </div>

          {/* Previews */}
          {image && (
            <div className="relative">
              <img
                src={image.preview}
                alt="Your photo, ready to post"
                className="w-full max-h-72 object-cover rounded-xl"
              />
              <button
                type="button"
                onClick={() => setImage(null)}
                disabled={submitting}
                aria-label="Remove photo"
                className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-full hover:bg-black/80"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
              <p className="mt-1 text-xs text-gray-500">
                Photo ready ({formatFileSize(image.file.size)})
              </p>
            </div>
          )}

          {video && (
            <div className="relative">
              <video
                src={video.preview}
                controls
                playsInline
                preload="metadata"
                className="w-full max-h-72 rounded-xl bg-black"
              />
              <button
                type="button"
                onClick={() => setVideo(null)}
                disabled={submitting}
                aria-label="Remove video"
                className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-full hover:bg-black/80"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
              <p className="mt-1 text-xs text-gray-500">
                Video ready ({formatFileSize(video.file.size)})
              </p>
            </div>
          )}

          {/* Pickers */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={imageInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImagePick}
            />
            <input
              ref={videoInput}
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              className="hidden"
              onChange={handleVideoPick}
            />

            <button
              type="button"
              onClick={() => imageInput.current?.click()}
              disabled={busy}
              className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <PhotoIcon className="w-5 h-5 text-indigo-500" />
              <span>{processing ? 'Preparing...' : 'Add photo'}</span>
            </button>

            <button
              type="button"
              onClick={() => videoInput.current?.click()}
              disabled={busy}
              className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <VideoCameraIcon className="w-5 h-5 text-indigo-500" />
              <span>Add video</span>
            </button>
          </div>

          <p className="text-xs text-gray-500">
            One photo or one short video per post (video up to {MAX_VIDEO_MB} MB).
            Please do not share phone numbers, ID numbers or other private
            details. Everyone in the community can see your post, and members
            can report it to moderators. If someone is in danger, call 999 or 112.
          </p>

          {submitting && (video || image) && (
            <p className="text-sm text-indigo-700 bg-indigo-50 rounded-lg px-3 py-2" role="status">
              Uploading. Please keep this page open. This can take a while on a
              slow connection.
            </p>
          )}

          <div className="flex justify-end space-x-3 pt-2 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || !content.trim()}
              className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostForm;