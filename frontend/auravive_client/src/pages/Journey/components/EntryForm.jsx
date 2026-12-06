import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import { XMarkIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import journeyService from '../../../services/journeyService';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiErrors';

const FORM_FIELDS = ['category', 'title', 'content', 'entry_date'];

const EntryForm = ({ entry, onClose, onSave, categories }) => {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      category: entry?.category || 'daily',
      title: entry?.title || '',
      content: entry?.content || '',
      // The date on the person's own phone, not the server's.
      entry_date: entry?.entry_date || format(new Date(), 'yyyy-MM-dd'),
    },
  });

  const onSubmit = async (data) => {
    const payload = {
      category: data.category,
      title: data.title.trim(),
      content: data.content.trim(),
      entry_date: data.entry_date || format(new Date(), 'yyyy-MM-dd'),
    };

    setLoading(true);

    try {
      if (entry) {
        await journeyService.updateEntry(entry.id, payload);
        toast.success('Entry updated.');
      } else {
        await journeyService.createEntry(payload);
        toast.success('Entry saved.');
      }

      onSave();
    } catch (error) {
      // Show each server message next to the field it belongs to.
      const fieldErrors = getFieldErrors(error);
      let highlighted = false;

      FORM_FIELDS.forEach((field) => {
        if (fieldErrors[field]) {
          setError(field, { type: 'server', message: fieldErrors[field] });
          highlighted = true;
        }
      });

      toast.error(
        highlighted
          ? 'Please fix the highlighted fields.'
          : getErrorMessage(error, 'Could not save your entry. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (error) =>
    `w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
      error ? 'border-red-500' : 'border-gray-300'
    }`;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={entry ? 'Edit entry' : 'New journal entry'}
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {entry ? 'Edit Entry' : 'New Journal Entry'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XMarkIcon className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="entry-category"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Category
            </label>
            <select
              id="entry-category"
              {...register('category', { required: 'Category is required' })}
              className={inputClass(errors.category)}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p role="alert" className="mt-1 text-sm text-red-600">
                {errors.category.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="entry-title"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Title
            </label>
            <input
              id="entry-title"
              {...register('title', {
                validate: (value) =>
                  value.trim() !== '' || 'Title is required',
                maxLength: {
                  value: 200,
                  message: 'Title must be 200 characters or fewer',
                },
              })}
              className={inputClass(errors.title)}
              placeholder="What's on your mind?"
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-sm text-red-600">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="entry-content"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Content
            </label>
            <textarea
              id="entry-content"
              {...register('content', {
                validate: (value) =>
                  value.trim() !== '' || 'Content is required',
              })}
              rows="6"
              className={inputClass(errors.content)}
              placeholder="Write your thoughts here..."
            />
            {errors.content && (
              <p role="alert" className="mt-1 text-sm text-red-600">
                {errors.content.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="entry-date"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Date
            </label>
            <input
              id="entry-date"
              {...register('entry_date')}
              type="date"
              className={inputClass(errors.entry_date)}
            />
            {errors.entry_date && (
              <p role="alert" className="mt-1 text-sm text-red-600">
                {errors.entry_date.message}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : entry ? 'Update Entry' : 'Create Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EntryForm;