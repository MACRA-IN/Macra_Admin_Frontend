import { apiClient } from '../client';

export const catalogApiService = {
  getDishes: (params) => apiClient.get('/catalog/dishes', { params }),
  getDishById: (dishId) => apiClient.get(`/catalog/dishes/${dishId}`),
  createDish: (dishData) => apiClient.post('/catalog/dishes', dishData),
  updateDish: (dishId, updateData) => apiClient.put(`/catalog/dishes/${dishId}`, updateData),
  publishDish: (dishId, reason) => apiClient.post(`/catalog/dishes/${dishId}/publish`, { reason }),
  getCategories: () => apiClient.get('/catalog/categories'),
  createCategory: (data) => apiClient.post('/catalog/categories', data),
  updateCategory: (categoryId, data) => apiClient.put(`/catalog/categories/${categoryId}`, data),
  deleteCategory: (categoryId) => apiClient.delete(`/catalog/categories/${categoryId}`),
};

