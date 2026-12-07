import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckIcon,
  ChevronDownIcon,
  LifebuoyIcon,
  LockClosedIcon,
  MinusIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';
import {
  PLAN_FEATURES,
  PLAN_SUMMARY,
  PRICING,
} from '../../utils/pricingConfig';
import { EMERGENCY, PRIMARY_HELPLINES, toTel } from '../../utils/crisis';

const formatKes = (amount) => `KES ${Number(amount).toLocaleString('en-KE')}`;

const primaryButton =
  'block w-full rounded-xl bg-indigo-600 px-5 py-3 text-center font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2';

const outlineButton =
  'block w-full rounded-xl border-2 border-indigo-600 px-5 py-3 text-center font-medium text-indigo-700 transition-colors hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2';

const DisabledButton = ({ children }) => (
  <button
    type="button"
    disabled
    className="w-full cursor-not-allowed rounded-xl bg-gray-100 px-5 py-3 font-medium text-gray-600"
  >
    {children}
  </button>
);

const Included = () => (
  <>
    <CheckIcon className="mx-auto h-5 w-5 text-emerald-600" aria-hidden="true" />
    <span className="sr-only">Included</span>
  </>
);

const NotIncluded = () => (
  <>
    <MinusIcon className="mx-auto h-5 w-5 text-gray-400" aria-hidden="true" />
    <span className="sr-only">Not included</span>
  </>
);

const TableCell = ({ value }) => {
  if (value === true) return <Included />;
  if (value === false) return <NotIncluded />;
  return <span className="text-sm text-gray-700">{value}</span>;
};

const PlanCard = ({ name, tagline, price, bullets, action, highlighted }) => (
  <div
    className={`relative flex flex-col rounded-2xl bg-white p-6 sm:p-8 ${
      highlighted
        ? 'border-2 border-indigo-500 shadow-xl'
        : 'border border-gray-200 shadow-sm'
    }`}
  >
    {highlighted && (
      <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
        Recommended
      </span>
    )}

    <h2 className="text-xl font-semibold text-gray-900">{name}</h2>
    <p className="mt-1 text-sm text-gray-600">{tagline}</p>

    <div className="mt-5 min-h-[88px]">{price}</div>

    <ul className="mt-6 flex-1 space-y-3">
      {bullets.map((bullet) => (
        <li key={bullet} className="flex items-start">
          <CheckIcon
            className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <span className="text-sm text-gray-700">{bullet}</span>
        </li>
      ))}
    </ul>

    <div className="mt-8">{action}</div>
  </div>
);

const FaqItem = ({ id, question, children }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-gray-200">
      <h3>
        <button
          type="button"
          id={`${id}-button`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between py-4 text-left text-base font-medium text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span>{question}</span>
          <ChevronDownIcon
            className={`ml-4 h-5 w-5 flex-shrink-0 text-gray-500 transition-transform ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-button`}
        hidden={!open}
        className="pb-4 text-sm leading-relaxed text-gray-600"
      >
        {children}
      </div>
    </div>
  );
};

const Pricing = () => {
  const { isAuthenticated, user } = useAuth();
  const [billing, setBilling] = useState('monthly');

  useEffect(() => {
    document.title = 'Pricing | Auravive';
  }, []);

  const isPremium = user?.plan_type === 'premium';

  const { monthly, yearly } = PRICING.premium;
  const canShowPrices = PRICING.showPrices && Number(monthly) > 0;
  const hasYearly = canShowPrices && Number(yearly) > 0;
  const savingsPercent = hasYearly
    ? Math.max(0, Math.round((1 - yearly / (monthly * 12)) * 100))
    : 0;
  const yearlyActive = hasYearly && billing === 'yearly';
  const displayPrice = yearlyActive ? Math.round(yearly / 12) : monthly;

  const contactLinks = [];

  if (PRICING.contact.email) {
    contactLinks.push({
      key: 'email',
      href: `mailto:${PRICING.contact.email}`,
      label: PRICING.contact.email,
    });
  }

  if (PRICING.contact.whatsappNumber) {
    contactLinks.push({
      key: 'whatsapp',
      href: `https://wa.me/${PRICING.contact.whatsappNumber.replace(/\D/g, '')}`,
      label: `WhatsApp ${PRICING.contact.whatsappDisplay || PRICING.contact.whatsappNumber}`,
    });
  }

  // ----- The two plan cards -----

  const freePrice = (
    <>
      <p className="text-4xl font-bold text-gray-900">Free</p>
      <p className="mt-1 text-sm text-gray-600">No payment needed</p>
    </>
  );

  const premiumPrice = canShowPrices ? (
    <>
      <p className="text-4xl font-bold text-gray-900">
        {formatKes(displayPrice)}
        <span className="text-base font-normal text-gray-600"> / month</span>
      </p>
      <p className="mt-1 text-sm text-gray-600">
        {yearlyActive
          ? `Billed ${formatKes(yearly)} once a year`
          : 'Billed monthly'}
      </p>
    </>
  ) : (
    <>
      <p className="text-2xl font-bold text-gray-900">Pricing announced soon</p>
      <p className="mt-1 text-sm text-gray-600">
        We will publish the price here before Premium opens.
      </p>
    </>
  );

  let freeAction;

  if (isAuthenticated) {
    freeAction = (
      <DisabledButton>
        {isPremium ? 'Included in Premium' : 'Your current plan'}
      </DisabledButton>
    );
  } else {
    freeAction = (
      <Link to="/register" className={outlineButton}>
        Create a free account
      </Link>
    );
  }

  let premiumAction;

  if (isPremium) {
    premiumAction = <DisabledButton>You are on Premium</DisabledButton>;
  } else if (!PRICING.paymentsOpen) {
    premiumAction = (
      <>
        <DisabledButton>Premium opens soon</DisabledButton>
        {!isAuthenticated && (
          <p className="mt-3 text-center text-sm text-gray-600">
            Create a free account now and upgrade when Premium opens.
          </p>
        )}
      </>
    );
  } else if (isAuthenticated) {
    premiumAction = (
      <Link to={PRICING.checkoutPath} className={primaryButton}>
        Upgrade to Premium
      </Link>
    );
  } else {
    premiumAction = (
      <>
        <Link
          to="/login"
          state={{ from: { pathname: PRICING.checkoutPath } }}
          className={primaryButton}
        >
          Sign in to upgrade
        </Link>
        <p className="mt-3 text-center text-sm text-gray-600">
          New here?{' '}
          <Link to="/register" className="font-medium text-indigo-700 hover:underline">
            Create a free account
          </Link>
        </p>
      </>
    );
  }

  // ----- Frequently asked questions -----

  const faqs = [
    {
      id: 'faq-free',
      question: 'What do I get for free?',
      answer: (
        <p>
          The core tools are free: mood tracking, your journal and goals, the
          community and support circles, the AI Companion (with an hourly
          limit), the Get Help directory and our free library. Crisis helplines
          and the Get Help directory are free for everyone.
        </p>
      ),
    },
    {
      id: 'faq-premium',
      question: 'What does Premium add?',
      answer: (
        <p>
          Premium unlocks the premium part of our library: the mindfulness
          practices, resources and courses marked Premium. Everything in the
          Free plan stays available.
        </p>
      ),
    },
    {
      id: 'faq-pay',
      question: 'How do I pay?',
      answer: <p>{PRICING.paymentsText}</p>,
    },
    {
      id: 'faq-trial',
      question: 'Is there a free trial?',
      answer: (
        <p>
          {PRICING.freeTrialDays
            ? `Yes. Premium includes a ${PRICING.freeTrialDays}-day free trial.`
            : 'There is no trial period. The Free plan lets you use the core tools, and you can upgrade whenever you are ready.'}
        </p>
      ),
    },
    {
      id: 'faq-cancel',
      question: 'Can I cancel, and what about refunds?',
      answer: <p>{PRICING.cancellationText}</p>,
    },
    {
      id: 'faq-privacy',
      question: 'Are my entries private?',
      answer: (
        <p>
          Your mood and journal entries are only visible to you in the app, and
          they are not shown in our staff admin pages. Your connection to
          Auravive is encrypted (HTTPS). Messages you send to the AI Companion
          are processed by an AI service to write its replies. Read our{' '}
          <Link to="/privacy" className="font-medium text-indigo-700 hover:underline">
            Privacy Policy
          </Link>{' '}
          for the details.
        </p>
      ),
    },
    {
      id: 'faq-care',
      question: 'Can Auravive replace therapy or emergency care?',
      answer: (
        <p>
          No. Auravive offers wellness support and is not a medical or
          emergency service. If you or someone else is in danger, call{' '}
          {EMERGENCY.display}. You can also reach Kenya Red Cross on 1199.
        </p>
      ),
    },
  ];

  return (
    <div className="bg-gradient-to-b from-indigo-50 via-white to-white px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-700">
            Pricing
          </p>
          <h1 className="mt-2 text-4xl font-bold text-gray-900 sm:text-5xl">
            Simple, honest pricing
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Everyone gets the core tools and crisis support information for free.
            Premium adds our full library of courses, guided practices and
            resources.
          </p>

          {hasYearly && (
            <div
              className="mt-8 inline-flex rounded-full bg-gray-100 p-1"
              role="group"
              aria-label="Billing period"
            >
              <button
                type="button"
                aria-pressed={billing === 'monthly'}
                onClick={() => setBilling('monthly')}
                className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                  billing === 'monthly'
                    ? 'bg-white text-gray-900 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                aria-pressed={billing === 'yearly'}
                onClick={() => setBilling('yearly')}
                className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                  billing === 'yearly'
                    ? 'bg-white text-gray-900 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Yearly
                {savingsPercent > 0 && (
                  <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                    Save {savingsPercent}%
                  </span>
                )}
              </button>
            </div>
          )}
        </header>

        {/* Crisis help is never behind a paywall */}
        <section
          aria-label="Crisis support is free"
          className="mx-auto mt-10 flex max-w-4xl flex-col gap-4 rounded-2xl border border-red-100 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start">
            <LifebuoyIcon
              className="mr-3 mt-0.5 h-6 w-6 flex-shrink-0 text-red-600"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-semibold text-gray-900">
                Crisis support is never behind a paywall
              </h2>
              <p className="mt-1 text-sm text-gray-700">
                If you need help right now, these lines are free to call.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${EMERGENCY.tel}`}
              className="inline-flex items-center rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              <PhoneIcon className="mr-1 h-4 w-4" aria-hidden="true" />
              Emergency: {EMERGENCY.display}
            </a>
            {PRIMARY_HELPLINES.map((line) => (
              <a
                key={line.id}
                href={`tel:${toTel(line.phone)}`}
                className="inline-flex items-center rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
              >
                <PhoneIcon className="mr-1 h-4 w-4" aria-hidden="true" />
                {line.name}: {line.phone}
              </a>
            ))}
          </div>
        </section>

        {/* Plans */}
        <section aria-label="Plans" className="mx-auto mt-12 grid max-w-4xl items-stretch gap-8 md:grid-cols-2">
          <PlanCard
            name="Free"
            tagline="Everything you need to begin"
            price={freePrice}
            bullets={PLAN_SUMMARY.free}
            action={freeAction}
          />
          <PlanCard
            name="Premium"
            tagline="The full learning library"
            price={premiumPrice}
            bullets={PLAN_SUMMARY.premium}
            action={premiumAction}
            highlighted
          />
        </section>

        {canShowPrices && (
          <p className="mt-4 text-center text-sm text-gray-600">
            All prices are in Kenyan shillings (KES).
          </p>
        )}

        {/* Comparison */}
        <section aria-labelledby="compare-heading" className="mx-auto mt-16 max-w-4xl">
          <h2 id="compare-heading" className="text-center text-2xl font-bold text-gray-900">
            Compare plans
          </h2>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                What is included in the Free and Premium plans
              </caption>
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th scope="col" className="px-4 py-3 text-sm font-semibold text-gray-900 sm:px-6">
                    Feature
                  </th>
                  <th scope="col" className="w-28 px-2 py-3 text-center text-sm font-semibold text-gray-900 sm:w-44">
                    Free
                  </th>
                  <th scope="col" className="w-28 px-2 py-3 text-center text-sm font-semibold text-indigo-700 sm:w-44">
                    Premium
                  </th>
                </tr>
              </thead>
              {PLAN_FEATURES.map((section) => (
                <tbody key={section.group}>
                  <tr className="bg-gray-50">
                    <th
                      scope="colgroup"
                      colSpan={3}
                      className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-600 sm:px-6"
                    >
                      {section.group}
                    </th>
                  </tr>
                  {section.rows.map((row) => (
                    <tr key={row.label} className="border-t border-gray-100">
                      <th
                        scope="row"
                        className="px-4 py-3 text-sm font-normal text-gray-800 sm:px-6"
                      >
                        {row.label}
                      </th>
                      <td className="px-2 py-3 text-center">
                        <TableCell value={row.free} />
                      </td>
                      <td className="px-2 py-3 text-center">
                        <TableCell value={row.premium} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>

          <p className="mt-3 text-center text-sm text-gray-600">
            Session fees, where they apply, are shown on each professional&apos;s
            profile before you book.
          </p>
        </section>

        {/* Trust */}
        <section aria-label="Privacy and safety" className="mx-auto mt-16 grid max-w-4xl gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <LockClosedIcon className="h-7 w-7 text-indigo-600" aria-hidden="true" />
            <h3 className="mt-3 font-semibold text-gray-900">Your entries stay yours</h3>
            <p className="mt-2 text-sm text-gray-600">
              Mood and journal entries are only visible to you in the app, not in
              our staff admin pages.
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <ShieldCheckIcon className="h-7 w-7 text-indigo-600" aria-hidden="true" />
            <h3 className="mt-3 font-semibold text-gray-900">Encrypted connection</h3>
            <p className="mt-2 text-sm text-gray-600">
              Everything you send to Auravive travels over an encrypted HTTPS
              connection.
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <LifebuoyIcon className="h-7 w-7 text-indigo-600" aria-hidden="true" />
            <h3 className="mt-3 font-semibold text-gray-900">Support, not emergency care</h3>
            <p className="mt-2 text-sm text-gray-600">
              Auravive offers wellness support. In an emergency, call{' '}
              {EMERGENCY.display}.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-heading" className="mx-auto mt-16 max-w-3xl">
          <h2 id="faq-heading" className="text-center text-2xl font-bold text-gray-900">
            Frequently asked questions
          </h2>
          <div className="mt-6 border-t border-gray-200">
            {faqs.map((item) => (
              <FaqItem key={item.id} id={item.id} question={item.question}>
                {item.answer}
              </FaqItem>
            ))}
          </div>
        </section>

        {/* Closing call to action */}
        <section className="mx-auto mt-16 max-w-4xl rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-10 text-center text-white sm:px-10">
          <h2 className="text-2xl font-bold sm:text-3xl">
            {isAuthenticated ? 'Keep going at your own pace' : 'Start with the free plan'}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-indigo-100">
            {isAuthenticated
              ? 'Your tools are waiting in your dashboard.'
              : 'Create a free account in a minute. No payment details needed.'}
          </p>
          <div className="mt-6">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="inline-block rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 transition-colors hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-600"
            >
              {isAuthenticated ? 'Go to your dashboard' : 'Create a free account'}
            </Link>
          </div>

          {contactLinks.length > 0 && (
            <p className="mt-6 text-sm text-indigo-100">
              Questions about billing? Contact us:{' '}
              {contactLinks.map((link, index) => (
                <React.Fragment key={link.key}>
                  {index > 0 && ' or '}
                  <a href={link.href} className="font-medium text-white underline">
                    {link.label}
                  </a>
                </React.Fragment>
              ))}
            </p>
          )}
        </section>

        <p className="mx-auto mt-10 max-w-3xl text-center text-xs text-gray-500">
          Auravive offers wellness support and is not a medical or emergency
          service. See our{' '}
          <Link to="/terms" className="underline hover:text-gray-700">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link to="/privacy" className="underline hover:text-gray-700">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
};

export default Pricing;