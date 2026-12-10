import api from './api';

export const billingService = {
  // What can be bought, and whether payments are open.
  getPlans: async () => {
    const response = await api.get('/billing/plans/');
    return response.data;
  },

  // Sends the M-Pesa prompt to the phone. The price is decided by the server.
  startCheckout: async (plan, phone) => {
    const response = await api.post('/billing/checkout/', { plan, phone });
    return response.data;
  },

  getPayment: async (paymentId) => {
    const response = await api.get(`/billing/payments/${paymentId}/`);
    return response.data;
  },
};

export default billingService;