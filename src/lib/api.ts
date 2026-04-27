import axiosClient from './axiosClient';

export const authApi = {
  login: (data: { username: string; password: string }) =>
    axiosClient.post('/auth/login', data),
  register: (data: {
    username: string; email: string; fullName: string;
    password: string; userRole: string;
  }) => axiosClient.post('/auth/register', data),
};

export const productApi = {
  getAll: (params?: { type?: string; rating?: number }) =>
    axiosClient.get('/products', { params }),
  getDetail: (id: number) => axiosClient.get(`/products/${id}`),
  search: (q: string) => axiosClient.get('/products/search', { params: { q } }),
  create: (data: any) => axiosClient.post('/products', data),
  update: (id: number, data: any) => axiosClient.put(`/products/${id}`, data),
  delete: (id: number) => axiosClient.delete(`/products/${id}`),
};

export const companyApi = {
  getAll: () => axiosClient.get('/companies'),
  getById: (id: number) => axiosClient.get(`/companies/${id}`),
  getMy: () => axiosClient.get('/companies/my'),
  create: (data: any) => axiosClient.post('/companies', data),
  update: (id: number, data: any) => axiosClient.put(`/companies/${id}`, data),
  delete: (id: number) => axiosClient.delete(`/companies/${id}`),
  getDashboard: () => axiosClient.get('/companydashboard/stats'),
};

export const reviewApi = {
  getLatest: (count = 10) =>
    axiosClient.get('/reviews/latest', { params: { count } }),
  getById: (id: number) => axiosClient.get(`/reviews/${id}`),
  getByProduct: (productId: number) =>
    axiosClient.get(`/reviews/product/${productId}`),
  create: (data: any) => axiosClient.post('/reviews', data),
  update: (id: number, data: any) => axiosClient.put(`/reviews/${id}`, data),
  delete: (id: number) => axiosClient.delete(`/reviews/${id}`),
};

export const commentApi = {
  create: (data: { reviewID: number; commentContent: string }) =>
    axiosClient.post('/comments', data),
  delete: (id: number) => axiosClient.delete(`/comments/${id}`),
};

export const reactionApi = {
  toggle: (data: { reviewID: number; type: string }) =>
    axiosClient.post('/reactions/toggle', data),
};

export const profileApi = {
  getMy: () => axiosClient.get('/profile'),
  getByUsername: (username: string) => axiosClient.get(`/profile/${username}`),
  update: (data: { fullName: string; avatar?: string }) =>
    axiosClient.put('/profile', data),
};

export const categoryApi = {
  getAll: () => axiosClient.get('/categories'),
};

export const uploadApi = {
  image: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return axiosClient.post('/upload/image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  avatar: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return axiosClient.post('/upload/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const reportApi = {
  create: (data: {
    targetType: string; targetID: number;
    reason: string; reportDescription?: string;
  }) => axiosClient.post('/reports', data),
};

export const adminApi = {
  getStats: () => axiosClient.get('/admin/dashboard/stats'),
  getReviews: (status?: string) =>
    axiosClient.get('/admin/reviews', { params: status ? { status } : {} }),
  updateReviewStatus: (id: number, status: string) =>
    axiosClient.patch(`/admin/reviews/${id}/status`, { status }),
  deleteReview: (id: number) => axiosClient.delete(`/admin/reviews/${id}`),
  getComments: () => axiosClient.get('/admin/comments'),
  deleteComment: (id: number) => axiosClient.delete(`/admin/comments/${id}`),
  getUsers: () => axiosClient.get('/admin/users'),
  deleteUser: (id: number) => axiosClient.delete(`/admin/users/${id}`),
  toggleUserActive: (id: number) =>
    axiosClient.patch(`/admin/users/${id}/toggle-active`),
  getCompanies: () => axiosClient.get('/admin/companies'),
  deleteCompany: (id: number) => axiosClient.delete(`/admin/companies/${id}`),
  getProducts: () => axiosClient.get('/admin/products'),
  toggleProductDisabled: (id: number) =>
    axiosClient.patch(`/admin/products/${id}/toggle-disabled`),
  deleteProduct: (id: number) => axiosClient.delete(`/admin/products/${id}`),
  getReports: () => axiosClient.get('/admin/reports'),
  deleteReport: (id: number) => axiosClient.delete(`/admin/reports/${id}`),
};
