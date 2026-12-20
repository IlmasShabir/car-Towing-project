import api from './axios';

export const getReviews = async () => api.get('/reviews');

export const getAdminReviews = async (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, value);
  });
  const qs = query.toString();
  return api.get(`/reviews/admin/list${qs ? `?${qs}` : ''}`);
};

export const createReview = async (reviewData) => {
  const data = await api.post('/reviews', reviewData);
  return data;
};

export const updateReviewStatus = async (id, status) =>
  api.patch(`/reviews/${id}/status`, { status });

export const deleteReview = async (id) => {
  const data = await api.delete(`/reviews/${id}`);
  return data;
};