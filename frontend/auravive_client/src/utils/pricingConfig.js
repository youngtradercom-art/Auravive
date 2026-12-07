// Everything on the Pricing page that the client may want to change lives
// here, so the page design never needs to be touched.

export const PRICING = {
  // Turn this on ONLY after the client has confirmed the prices below.
  showPrices: false,

  // Turn this on ONLY when online payment (M-Pesa) really works.
  paymentsOpen: false,

  // Where the upgrade button goes once payments are open.
  checkoutPath: '/checkout',

  // EXAMPLE PRICES in Kenyan shillings. They are not shown to anyone until
  // showPrices is true. Set yearly to null if there is no yearly plan.
  premium: {
    monthly: 500,
    yearly: 5000,
  },

  // A number of days if there is a free trial, otherwise null.
  freeTrialDays: null,

  // Keep in step with the "ai_chat" limit in the backend settings.
  aiMessagesPerHour: 30,

  paymentsText:
    'Online payments are not open yet. When they open you will be able to pay with M-Pesa, and we will announce it here.',

  cancellationText:
    'Cancellation and refund terms will be published here before payments open.',

  // Leave a value empty to hide it from the page.
  contact: {
    email: '',
    whatsappNumber: '', // digits only, for example 254712345678
    whatsappDisplay: '', // how it is written on screen
  },
};

// The short lists on the two plan cards.
export const PLAN_SUMMARY = {
  free: [
    'Mood tracking, journal and goals',
    'Community and support circles',
    `AI Companion (up to ${PRICING.aiMessagesPerHour} messages per hour)`,
    'Get Help directory and crisis helplines',
    'Free mindfulness practices, resources and courses',
  ],
  premium: [
    'Everything in the Free plan',
    'Premium mindfulness practices',
    'Premium resources and guides',
    'Premium courses with all lessons',
  ],
};

// The comparison table. A value is true, false, or a short piece of text.
export const PLAN_FEATURES = [
  {
    group: 'Everyday wellbeing',
    rows: [
      { label: 'Mood tracking', free: true, premium: true },
      { label: 'Journal and goals', free: true, premium: true },
      { label: 'Community and support circles', free: true, premium: true },
      {
        label: 'Get Help directory and crisis helplines',
        free: true,
        premium: true,
      },
    ],
  },
  {
    group: 'AI Companion',
    rows: [
      {
        label: 'AI Companion conversations',
        free: `Up to ${PRICING.aiMessagesPerHour} messages per hour`,
        premium: `Up to ${PRICING.aiMessagesPerHour} messages per hour`,
      },
    ],
  },
  {
    group: 'Professional support',
    rows: [
      {
        label: 'Request sessions with professionals',
        free: true,
        premium: true,
      },
    ],
  },
  {
    group: 'Learning library',
    rows: [
      {
        label: 'Free mindfulness practices, resources and courses',
        free: true,
        premium: true,
      },
      { label: 'Premium mindfulness practices', free: false, premium: true },
      { label: 'Premium resources and guides', free: false, premium: true },
      { label: 'Premium courses with all lessons', free: false, premium: true },
    ],
  },
];