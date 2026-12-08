import api from './api';

export const chatService = {
  // Without afterId: the latest messages. With afterId: only newer ones.
  getMessages: async (circleId, afterId) => {
    const params = afterId === undefined ? {} : { after: afterId };
    const response = await api.get(`/circles/${circleId}/chat/`, { params });
    return response.data;
  },

  sendMessage: async (circleId, content) => {
    const response = await api.post(`/circles/${circleId}/chat/`, { content });
    return response.data;
  },

  reportMessage: async (messageId) => {
    const response = await api.post(`/chat/messages/${messageId}/report/`);
    return response.data;
  },
};

export default chatService;