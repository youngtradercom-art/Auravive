import api from './api';

export const communityService = {
  getCircle: async (circleId) => {
    const response = await api.get(`/circles/${circleId}/`);
    return response.data;
  },

  getAllCircles: async () => {
    const response = await api.get('/circles/');
    return response.data;
  },

  joinCircle: async (circleId) => {
    const response = await api.post(`/circles/${circleId}/join/`);
    return response.data;
  },

  leaveCircle: async (circleId) => {
    const response = await api.post(`/circles/${circleId}/leave/`);
    return response.data;
  },

  getPosts: async ({ page = 1, search } = {}) => {
    const params = { page };
    if (search) params.search = search;
    const response = await api.get('/posts/', { params });
    return response.data;
  },

  createPost: async (data) => {
    const response = await api.post('/posts/', data);
    return response.data;
  },

  deletePost: async (postId) => {
    const response = await api.delete(`/posts/${postId}/`);
    return response.data;
  },

  likePost: async (postId) => {
    const response = await api.post(`/posts/${postId}/like/`);
    return response.data;
  },

  commentOnPost: async (postId, content) => {
    const response = await api.post(`/posts/${postId}/comments/`, { content });
    return response.data;
  },

  reportPost: async (postId) => {
    const response = await api.post(`/posts/${postId}/report/`);
    return response.data;
  },
};

export default communityService;