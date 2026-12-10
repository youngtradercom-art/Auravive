import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import {
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  LockClosedIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';
import billingService from '../../services/billingService';
import { PRICING } from '../../utils/pricingConfig';
import { getErrorMessage } from '../../utils/apiErrors';

const STORAGE_KEY = 'auravive_pending_payment';
const SLOW_AFTER_MS = 150000;

const formatKes = (amount) => `KES ${Number(amount).toLocaleString('en-KE')}`;

const longDate = (value) => {
  try {
    return format(new Date(value), 'd MMMM yyyy');
  } catch {
    return '';
  }
};

const durationLabel = (days) => (days >= 365 ? '1 year' : `${days} days`);

const normalizePhone = (raw) => {
  let digits = String(raw || '').replace(/[\s\-().]/g, '');

  if (digits.startsWith('+')) digits = digits.slice(1);

  if (digits.startsWith('0')) {
    digits = `254${digits.slice(1)}`;
  } else if (/^[71]\d{8}$/.test(digits)) {
    digits = `254${digits}`;
  }

  return /^254[17]\d{8}$/.test(digits) ? digits : null;
};

const remember = (id) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, String(id));
  } catch {
    /* storage can be switched off; nothing is lost */
  }
};

const forget = () => {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
};

const Card = ({ children }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
    {children}
  </div>
);

const Checkout = () => {
  const { user, refreshUser } = useAuth();

  const [plansData, setPlansData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [step, setStep] = useState('form'); // form, waiting, paid, failed
  const [paymentId, setPaymentId] = useState(null);
  const [result, setResult] = useState(null);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    document.title = 'Upgrade to Premium | Auravive';
  }, []);

  // Load the plans from the server, and carry on with a payment that was
  // already waiting if the page was reloaded.
  useEffect(() => {
    let cancelled = false;

    billingService
      .getPlans()
      .then((data) => {
        if (cancelled) return;

        setPlansData(data);

        if (data.plans?.length) {
          setSelected(data.plans[0].id);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(getErrorMessage(error, 'Could not load the plans.'));
        }
      });

    try {
      const saved = Number(sessionStorage.getItem(STORAGE_KEY));

      if (saved) {
        setPaymentId(saved);
        setStep('waiting');
      }
    } catch {
      /* ignore */
    }

    return () => {
      cancelled = true;
    };
  }, []);

  // While the customer enters her PIN, ask the server every few seconds.
  useEffect(() => {
    if (step !== 'waiting' || !paymentId) return undefined;

    let cancelled = false;
    let timer = null;
    const startedAt = Date.now();

    const check = async () => {
      if (cancelled) return;

      try {
        const data = await billingService.getPayment(paymentId);

        if (cancelled) return;

        if (data.status === 'paid') {
          forget();
          setResult(data);
          await refreshUser().catch(() => {});

          if (!cancelled) setStep('paid');
          return;
        }

        if (['failed', 'cancelled', 'expired'].includes(data.status)) {
          forget();
          setResult(data);
          setStep('failed');
          return;
        }
      } catch (error) {
        // A slow connection should not end the wait. Keep trying.
      }

      const waited = Date.now() - startedAt;

      if (waited > SLOW_AFTER_MS) setSlow(true);

      timer = setTimeout(check, waited > SLOW_AFTER_MS ? 10000 : 3000);
    };

    timer = setTimeout(check, 3000);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [step, paymentId, refreshUser]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const normalized = normalizePhone(phone);

    if (!selected) {
      setFormError('Please choose a plan.');
      return;
    }

    if (!normalized) {
      setFormError('Enter a valid Safaricom number, for example 0712 345 678.');
      return;
    }

    setSubmitting(true);

    try {
      const data = await billingService.startCheckout(selected, normalized);

      remember(data.payment_id);
      setPaymentId(data.payment_id);
      setSlow(false);
      setStep('waiting');
    } catch (error) {
      const existing = error.response?.data?.payment_id;

      if (error.response?.status === 409 && existing) {
        remember(existing);
        setPaymentId(existing);
        setSlow(false);
        setStep('waiting');
      } else {
        setFormError(
          getErrorMessage(error, 'Could not start the payment. Please try again.')
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const startOver = () => {
    forget();
    setPaymentId(null);
    setResult(null);
    setSlow(false);
    setStep('form');
  };

  const contactLine = PRICING.contact.email || PRICING.contact.whatsappDisplay;

  if (loadError) {
    return (
      <div className="mx-auto max-w-xl">
        <Card>
          <h1 className="text-xl font-semibold text-gray-900">Something went wrong</h1>
          <p className="mt-2 text-gray-600">{loadError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700"
          >
            Try again
          </button>
        </Card>
      </div>
    );
  }

  if (!plansData && step === 'form') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status">
        <ArrowPathIcon className="h-10 w-10 animate-spin text-indigo-600" />
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  if (plansData && !plansData.payments_open && step === 'form') {
    return (
      <div className="mx-auto max-w-xl">
        <Card>
          <h1 className="text-xl font-semibold text-gray-900">Premium opens soon</h1>
          <p className="mt-2 text-gray-600">
            Online payment is not open yet. Your free account keeps working,
            and we will announce Premium on the pricing page.
          </p>
          <div className="mt-5 flex gap-3">
            <Link
              to="/pricing"
              className="rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700"
            >
              See pricing
            </Link>
            <Link
              to="/dashboard"
              className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700 hover:bg-gray-50"
            >
              Back to the dashboard
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (step === 'paid') {
    return (
      <div className="mx-auto max-w-xl">
        <Card>
          <div className="text-center" role="status">
            <CheckCircleIcon className="mx-auto h-14 w-14 text-emerald-600" />
            <h1 className="mt-3 text-2xl font-bold text-gray-900">Premium is active</h1>
            <p className="mt-2 text-gray-600">
              Thank you. Your payment was received.
              {result?.premium_until &&
                ` Premium runs until ${longDate(result.premium_until)}.`}
            </p>
            {result?.receipt && (
              <p className="mt-3 text-sm text-gray-600">
                M-Pesa receipt: <strong>{result.receipt}</strong>
              </p>
            )}
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/courses"
                className="rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700"
              >
                Explore Premium courses
              </Link>
              <Link
                to="/dashboard"
                className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700 hover:bg-gray-50"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (step === 'failed') {
    return (
      <div className="mx-auto max-w-xl">
        <Card>
          <div className="text-center" role="alert">
            <ExclamationTriangleIcon className="mx-auto h-14 w-14 text-amber-500" />
            <h1 className="mt-3 text-2xl font-bold text-gray-900">Payment not completed</h1>
            <p className="mt-2 text-gray-600">
              {result?.message || 'The payment was not completed.'}
            </p>
            <p className="mt-3 text-sm text-gray-600">
              If money left your M-Pesa account, please contact us
              {contactLine ? ` on ${contactLine}` : ''} and include the M-Pesa
              message you received.
            </p>
            <button
              type="button"
              onClick={startOver}
              className="mt-6 rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700"
            >
              Try again
            </button>
          </div>
        </Card>
      </div>
    );
  }

  if (step === 'waiting') {
    return (
      <div className="mx-auto max-w-xl">
        <Card>
          <div className="text-center" role="status" aria-live="polite">
            <ArrowPathIcon className="mx-auto h-12 w-12 animate-spin text-indigo-600" />
            <h1 className="mt-4 text-2xl font-bold text-gray-900">
              Check your phone
            </h1>
            <p className="mt-2 text-gray-600">
              An M-Pesa prompt was sent to your phone. Enter your M-Pesa PIN to
              finish. Please keep this page open.
            </p>
            {slow && (
              <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                This is taking longer than usual. If you already entered your
                PIN, your Premium will switch on as soon as M-Pesa confirms.
                You can also close this page and check your profile later.
              </p>
            )}
            <button
              type="button"
              onClick={startOver}
              className="mt-6 text-sm text-gray-600 underline hover:text-gray-900"
            >
              I did not get a prompt, start again
            </button>
          </div>
        </Card>
      </div>
    );
  }

  const plans = plansData?.plans || [];
  const isPremium = user?.plan_type === 'premium';
  const monthly = plans.find((plan) => plan.id === 'premium_monthly');

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {plansData?.environment === 'sandbox' && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="note">
          <strong>Test mode.</strong> No real money is charged.
        </p>
      )}

      <Card>
        <h1 className="text-2xl font-bold text-gray-900">Upgrade to Premium</h1>
        <p className="mt-1 text-gray-600">
          Unlock the premium mindfulness practices, resources and courses.
        </p>

        {isPremium && (
          <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {user?.premium_until
              ? `Your Premium is active until ${longDate(user.premium_until)}. Paying now adds more time after that date.`
              : 'You already have Premium.'}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
          <fieldset>
            <legend className="text-sm font-medium text-gray-900">Choose a plan</legend>
            <div className="mt-3 space-y-3">
              {plans.map((plan) => {
                const saving =
                  plan.days >= 365 && monthly
                    ? Math.round((1 - plan.amount / (monthly.amount * 12)) * 100)
                    : 0;

                return (
                  <label
                    key={plan.id}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 ${
                      selected === plan.id
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <span className="flex items-center">
                      <input
                        type="radio"
                        name="plan"
                        value={plan.id}
                        checked={selected === plan.id}
                        onChange={() => setSelected(plan.id)}
                        className="mr-3 h-4 w-4 text-indigo-600"
                      />
                      <span>
                        <span className="block font-medium text-gray-900">
                          {plan.name}
                        </span>
                        <span className="block text-sm text-gray-600">
                          {durationLabel(plan.days)}
                          {saving > 0 ? `, save ${saving}%` : ''}
                        </span>
                      </span>
                    </span>
                    <span className="font-semibold text-gray-900">
                      {formatKes(plan.amount)}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="mpesa-phone" className="block text-sm font-medium text-gray-900">
              M-Pesa phone number
            </label>
            <input
              id="mpesa-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="0712 345 678"
              aria-invalid={Boolean(formError)}
              aria-describedby="mpesa-phone-help"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
            />
            <p id="mpesa-phone-help" className="mt-1 text-xs text-gray-600">
              The Safaricom number that will receive the payment prompt.
            </p>
            {formError && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {formError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || !selected}
            className="w-full rounded-xl bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Sending the prompt...' : 'Pay with M-Pesa'}
          </button>
        </form>

        <ol className="mt-6 list-decimal space-y-1 pl-5 text-sm text-gray-600">
          <li>You get a prompt on your phone.</li>
          <li>You enter your M-Pesa PIN. We never see it.</li>
          <li>Premium switches on as soon as M-Pesa confirms.</li>
        </ol>

        <p className="mt-5 flex items-start text-xs text-gray-600">
          <LockClosedIcon className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
          <span>
            Payments are processed by Safaricom M-Pesa. {PRICING.cancellationText}{' '}
            See our{' '}
            <Link to="/terms" className="underline hover:text-gray-900">
              Terms
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="underline hover:text-gray-900">
              Privacy Policy
            </Link>
            .
          </span>
        </p>
      </Card>
    </div>
  );
};

export default Checkout;