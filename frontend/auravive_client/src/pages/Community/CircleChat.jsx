import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  FlagIcon,
  LifebuoyIcon,
  PaperAirplaneIcon,
} from '@heroicons/react/24/outline';
import communityService from '../../services/communityService';
import chatService from '../../services/chatService';
import CrisisHelp from '../AIChat/components/CrisisHelp';
import { getErrorMessage } from '../../utils/apiErrors';

const POLL_MS = 4000;
const MAX_POLL_MS = 30000;
const MAX_LENGTH = 500;

const timeOf = (value) => {
  try {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : format(date, 'HH:mm');
  } catch {
    return '';
  }
};

const CircleChat = () => {
  const { circleId } = useParams();

  const [circle, setCircle] = useState(null);
  const [loadingCircle, setLoadingCircle] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [joining, setJoining] = useState(false);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [offline, setOffline] = useState(false);
  const [crisisResources, setCrisisResources] = useState(null);
  const [showUrgent, setShowUrgent] = useState(false);

  const lastIdRef = useRef(0);
  const stickToBottomRef = useRef(true);
  const listRef = useRef(null);
  const endRef = useRef(null);

  // Load the circle so we know whether the person is a member.
  useEffect(() => {
    let cancelled = false;

    setLoadingCircle(true);
    setLoadError('');

    communityService
      .getCircle(circleId)
      .then((data) => {
        if (!cancelled) setCircle(data);
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(getErrorMessage(error, 'This support circle could not be found.'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingCircle(false);
      });

    return () => {
      cancelled = true;
    };
  }, [circleId]);

  const isMember = Boolean(circle?.is_member);

  // Check for new messages every few seconds while the page is open.
  useEffect(() => {
    if (!isMember) return undefined;

    let cancelled = false;
    let timer = null;
    let delay = POLL_MS;

    lastIdRef.current = 0;
    setMessages([]);

    const applyUpdate = (data, replace) => {
      const incoming = Array.isArray(data.messages) ? data.messages : [];
      const hidden = new Set(data.hidden_ids || []);

      setMessages((previous) => {
        const base = replace ? [] : previous;
        const known = new Set(base.map((message) => message.id));
        const merged = [
          ...base,
          ...incoming.filter((message) => !known.has(message.id)),
        ].filter((message) => !hidden.has(message.id));

        return merged.slice(-300);
      });

      if (incoming.length > 0) {
        const newest = incoming[incoming.length - 1].id;

        if (newest > lastIdRef.current) {
          lastIdRef.current = newest;
        }
      }
    };

    const tick = async (first) => {
      if (cancelled) return;

      // Do nothing while the tab is in the background.
      if (!first && document.visibilityState === 'hidden') {
        timer = setTimeout(() => tick(false), POLL_MS);
        return;
      }

      try {
        const data = await chatService.getMessages(
          circleId,
          first ? undefined : lastIdRef.current
        );

        if (cancelled) return;

        delay = POLL_MS;
        setOffline(false);
        applyUpdate(data, first);
      } catch (error) {
        if (cancelled) return;

        if (error.response?.status === 403 || error.response?.status === 404) {
          setLoadError(getErrorMessage(error, 'You cannot use this chat.'));
          return;
        }

        setOffline(true);
        delay = Math.min(delay * 2, MAX_POLL_MS);
      }

      timer = setTimeout(() => tick(false), delay);
    };

    tick(true);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isMember, circleId]);

  // Keep the newest message in view, unless the person scrolled up to read.
  useEffect(() => {
    if (stickToBottomRef.current) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleScroll = () => {
    const list = listRef.current;

    if (!list) return;

    stickToBottomRef.current =
      list.scrollHeight - list.scrollTop - list.clientHeight < 80;
  };

  const handleJoin = async () => {
    setJoining(true);

    try {
      await communityService.joinCircle(circleId);
      setCircle((previous) => ({ ...previous, is_member: true }));
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not join this circle.'));
    } finally {
      setJoining(false);
    }
  };

  const handleSend = async (event) => {
    event.preventDefault();

    const text = input.trim();

    if (!text || sending) return;

    setSending(true);

    try {
      const data = await chatService.sendMessage(circleId, text);

      setInput('');
      stickToBottomRef.current = true;
      setMessages((previous) =>
        previous.some((message) => message.id === data.message.id)
          ? previous
          : [...previous, data.message]
      );

      if (data.crisis_resources) {
        setCrisisResources(data.crisis_resources);
      }
    } catch (error) {
      // The words stay in the box, so nothing the person wrote is lost.
      toast.error(getErrorMessage(error, 'Could not send your message.'));
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend(event);
    }
  };

  const handleReport = async (message) => {
    if (
      !window.confirm(
        'Report this message to the moderators? It will be hidden while it is reviewed.'
      )
    ) {
      return;
    }

    try {
      await chatService.reportMessage(message.id);
      setMessages((previous) => previous.filter((item) => item.id !== message.id));
      toast.success('Thank you. The message was sent to the moderators.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not report this message.'));
    }
  };

  if (loadingCircle) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]" role="status">
        <ArrowPathIcon className="w-10 h-10 text-indigo-600 animate-spin" />
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  if (loadError || !circle) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-gray-200 p-8 text-center">
        <h1 className="text-xl font-semibold text-gray-900">Chat unavailable</h1>
        <p className="mt-2 text-gray-600">
          {loadError || 'This support circle could not be found.'}
        </p>
        <Link
          to="/community"
          className="mt-5 inline-block px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          Back to the community
        </Link>
      </div>
    );
  }

  if (!isMember) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-gray-200 p-8 text-center">
        <div className="text-4xl" aria-hidden="true">
          {circle.icon || '\u{1F4AC}'}
        </div>
        <h1 className="mt-3 text-xl font-semibold text-gray-900">{circle.name}</h1>
        <p className="mt-2 text-gray-600">{circle.description}</p>
        <p className="mt-4 text-sm text-gray-600">
          Join this support circle to read and write in its chat. Only members
          can see the messages.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={handleJoin}
            disabled={joining}
            className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60"
          >
            {joining ? 'Joining...' : 'Join this circle'}
          </button>
          <Link
            to="/community"
            className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Back
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto h-[calc(100dvh-6rem)] flex flex-col bg-white rounded-2xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 p-3 sm:p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3 min-w-0">
          <Link
            to="/community"
            aria-label="Back to the community"
            className="p-2 -ml-1 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </Link>
          <span className="text-2xl" aria-hidden="true">
            {circle.icon || '\u{1F4AC}'}
          </span>
          <div className="min-w-0">
            <h1 className="font-semibold text-gray-900 truncate">{circle.name}</h1>
            <p className="text-xs text-gray-500">
              {circle.members_count}{' '}
              {circle.members_count === 1 ? 'member' : 'members'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowUrgent((open) => !open)}
          aria-expanded={showUrgent}
          className="flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 flex-shrink-0"
        >
          <LifebuoyIcon className="w-5 h-5" />
          <span>Urgent help</span>
        </button>
      </div>

      {showUrgent && (
        <div className="px-4 pb-3 border-b border-gray-200">
          <CrisisHelp all />
        </div>
      )}

      {/* Notice */}
      <p className="px-4 py-2 text-xs text-gray-600 bg-amber-50 border-b border-amber-100">
        Be kind and respect each other's privacy. This chat is for members only
        and is not monitored around the clock. Moderators review reported
        messages. Please do not share phone numbers or links. If someone is in
        danger, call 999 or 112.
      </p>

      {offline && (
        <p className="px-4 py-2 text-xs text-amber-900 bg-amber-100" role="status">
          Reconnecting... messages will appear when your connection is back.
        </p>
      )}

      {/* Messages */}
      <div
        ref={listRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50"
        role="log"
        aria-live="polite"
        aria-label={`Chat in ${circle.name}`}
      >
        {messages.length === 0 && (
          <p className="text-center text-sm text-gray-500 py-10">
            No messages yet. Say hello to the circle.
          </p>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.mine ? 'justify-end' : 'justify-start'}`}
          >
            <div className="max-w-[85%] sm:max-w-[75%] min-w-0">
              {!message.mine && (
                <p className="text-xs font-medium text-gray-600 mb-0.5 ml-1">
                  {message.author}
                </p>
              )}
              <div
                className={`rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap break-words ${
                  message.mine
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-800 border border-gray-200'
                }`}
              >
                {message.content}
              </div>
              <div
                className={`mt-0.5 flex items-center gap-2 text-xs text-gray-500 ${
                  message.mine ? 'justify-end' : 'ml-1'
                }`}
              >
                <span>{timeOf(message.created_at)}</span>
                {!message.mine && (
                  <button
                    type="button"
                    onClick={() => handleReport(message)}
                    aria-label="Report this message"
                    className="inline-flex items-center hover:text-amber-700"
                  >
                    <FlagIcon className="w-3.5 h-3.5 mr-0.5" />
                    Report
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        <div ref={endRef} />
      </div>

      {/* Help shown to a person whose message suggested a crisis */}
      {crisisResources && (
        <div className="px-4 pb-2 bg-white border-t border-red-100">
          <p className="pt-3 text-sm text-gray-800">
            We noticed your message. You do not have to face this alone, and
            help is free to call right now.
          </p>
          <CrisisHelp resources={crisisResources} />
        </div>
      )}

      {/* Write a message */}
      <form onSubmit={handleSend} className="p-3 sm:p-4 border-t border-gray-200 bg-white">
        <div className="flex items-end space-x-2">
          <div className="flex-1 relative">
            <label htmlFor="chat-input" className="sr-only">
              Write a message
            </label>
            <textarea
              id="chat-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              maxLength={MAX_LENGTH}
              placeholder="Write a message..."
              disabled={sending}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || sending}
            aria-label="Send message"
            className="p-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </button>
        </div>
        <p className="mt-1 text-xs text-gray-500 text-right">
          {input.length}/{MAX_LENGTH}
        </p>
      </form>
    </div>
  );
};

export default CircleChat;