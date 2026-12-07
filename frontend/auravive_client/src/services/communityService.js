import api from './api';

export const communityService = {
  // Posts
  getPosts: async (params = {}) => {
    const response = await api.get('/posts/', { params });
    return response.data;
  },

  getPost: async (id) => {
    const response = await api.get(`/posts/${id}/`);
    return response.data;
  },

  createPost: async (data) => {
    // Photos and videos take longer to send, especially on slow connections.
    const isUpload = typeof FormData !== 'undefined' && data instanceof FormData;
    const response = await api.post(
      '/posts/',
      data,
      isUpload ? { timeout: 300000 } : undefined
    );
    return response.data;
  },

  updatePost: async (id, data) => {
    const response = await api.put(`/posts/${id}/`, data);
    return response.data;
  },

  deletePost: async (id) => {
    const response = await api.delete(`/posts/${id}/`);
    return response.data;
  },

  likePost: async (id) => {
    const response = await api.post(`/posts/${id}/like/`);
    return response.data;
  },

  commentOnPost: async (id, content) => {
    const response = await api.post(`/posts/${id}/comment/`, { content });
    return response.data;
  },

  // Sends a post to the moderators. It stays hidden while it is reviewed.
  reportPost: async (id) => {
    const response = await api.post(`/posts/${id}/report/`);
    return response.data;
  },

  // Support Circles
  getCircles: async (params = {}) => {
    const response = await api.get('/circles/', { params });
    return response.data;
  },

  // The server sends circles in pages of 10, so keep asking until done.
  getAllCircles: async () => {
    const circles = [];

    for (let page = 1; page <= 20; page += 1) {
      const response = await api.get('/circles/', { params: { page } });
      const data = response.data;

      if (Array.isArray(data)) {
        return data;
      }

      circles.push(...(data.results || []));

      if (!data.next) {
        break;
      }
    }

    return circles;
  },

  joinCircle: async (id) => {
    const response = await api.post(`/circles/${id}/join/`);
    return response.data;
  },

  leaveCircle: async (id) => {
    const response = await api.post(`/circles/${id}/leave/`);
    return response.data;
  },
};

export default communityService;