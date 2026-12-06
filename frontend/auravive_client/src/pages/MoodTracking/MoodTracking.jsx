import React, { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import { ArrowPathIcon, PlusIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import moodService from './services/moodService';
import MoodHistory from './components/MoodHistory';
import MoodStats from './MoodStats';
import { getErrorMessage } from '../../utils/apiErrors';

const MOOD_OPTIONS = [
  { value: 'amazing', label: 'Amazing', emoji: '\u{1F60A}' },
  { value: 'good', label: 'Good', emoji: '\u{1F642}' },
  { value: 'okay', label: 'Okay', emoji: '\u{1F610}' },
  { value: 'bad', label: 'Bad', emoji: '\u{1F641}' },
  { value: 'awful', label: 'Awful', emoji: '\u{1F622}' },
];

const MoodTracking = () => {
  const [moods, setMoods] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMood, setSelectedMood] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const fetchMoods = useCallback(async () => {
    try {
      const response = await moodService.getMoods();
      setMoods(response.results || response);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load moods'));
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      setStats(await moodService.getStats());
    } catch (error) {
      console.error('Failed to load mood stats', error);
    }
  }, []);

  useEffect(() => {
    Promise.all([fetchMoods(), fetchStats()]).finally(() => setLoading(false));
  }, [fetchMoods, fetchStats]);

  const onSubmit = async (data) => {
    if (!selectedMood) {
      toast.error('Please choose how you are feeling.');
      return;
    }

    // Use the time on the person's own phone, so it matches their day.
    const now = new Date();

    try {
      await moodService.createMood({
        mood_type: selectedMood.value,
        note: data.note || '',
        date: format(now, 'yyyy-MM-dd'),
        time: format(now, 'HH:mm:ss'),
      });

      toast.success('Mood saved.');
      reset();
      setSelectedMood(null);
      setShowForm(false);
      fetchMoods();
      fetchStats();
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'Could not save your mood. Please try again.')
      );
      // On a slow connection the server may have saved it anyway.
      fetchMoods();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]" role="status">
        <ArrowPathIcon className="w-12 h-12 text-indigo-600 animate-spin" />
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mood Tracking</h1>
          <p className="text-gray-500">Track, analyze & understand your moods</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-indigo-700 transition-colors flex-shrink-0"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Track Mood</span>
        </button>
      </div>

      {/* Stats */}
      <MoodStats stats={stats} />

      {/* Mood Form */}
      {showForm && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">How are you feeling?</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <fieldset>
              <legend className="block text-sm font-medium text-gray-700 mb-2">
                Select your mood
              </legend>
              <div className="grid grid-cols-5 gap-1 sm:gap-2">
                {MOOD_OPTIONS.map((mood) => (
                  <button
                    key={mood.value}
                    type="button"
                    aria-pressed={selectedMood?.value === mood.value}
                    onClick={() => setSelectedMood(mood)}
                    className={`flex flex-col items-center p-2 sm:p-3 rounded-lg border-2 transition-all ${
                      selectedMood?.value === mood.value
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {mood.emoji}
                    </span>
                    <span className="mt-1 text-[11px] sm:text-xs text-gray-600">
                      {mood.label}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="mood-note"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Notes (optional)
              </label>
              <textarea
                id="mood-note"
                {...register('note')}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="How are you feeling today? Any specific reasons?"
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!selectedMood || isSubmitting}
              >
                {isSubmitting ? 'Saving...' : 'Save Mood'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mood History */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Mood History</h2>
        <MoodHistory moods={moods} />
      </div>
    </div>
  );
};

export default MoodTracking;