import { apiClient } from '../client';
import { ADMIN_ROOT_URL } from '../../config/api';

/**
 * Customers: read from the Macra server's customer records (mirrored from the User service when a
 * customer uses cart/checkout). Account status is owned by the User service, so it is read-only here.
 */
export const customersApiService = {
  getCustomers: ({ status, search } = {}) =>
    apiClient.get('/customers', { params: { status, search: search || undefined } }).then((res) => ({
      data: res.data,
      total: res.data?.length ?? 0,
    })),
  getCustomerById: (id) => apiClient.get(`/customers/${id}`),
  updateCustomerStatus: async () => {
    throw { code: 'NOT_SUPPORTED', message: 'Customer account status is managed by the User service and cannot be changed here yet.' };
  },
  updateCustomer: async () => {
    throw { code: 'NOT_SUPPORTED', message: 'Customer profiles are edited by the customer in the app.' };
  },
};

// UI role filters map to the two backend admin roles.
const BACKEND_ROLE = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  OPERATIONS_MANAGER: 'ORGANIZATION_ADMIN',
  FINANCE_MANAGER: 'ORGANIZATION_ADMIN',
  SUPPORT_MANAGER: 'ORGANIZATION_ADMIN',
};

/** Admin users: KitchenStaff accounts with SUPER_ADMIN / ORGANIZATION_ADMIN roles. */
export const adminUsersApiService = {
  getAdminUsers: ({ role, search } = {}) =>
    apiClient
      .get('/admin-users', { params: { role: role && role !== 'ALL' ? BACKEND_ROLE[role] || role : undefined, search: search || undefined } })
      .then((res) => ({ data: res.data, total: res.data?.length ?? 0 })),
  getAdminUserById: async (id) => {
    const res = await apiClient.get('/admin-users');
    const user = (res.data || []).find((u) => u.id === String(id));
    if (!user) throw { code: 'NOT_FOUND', message: 'Admin user not found' };
    return { data: user };
  },
  createAdminUser: ({ name, email, phone, password }) => apiClient.post('/admin-users', { name, email, phone, password }),
  updateUserStatus: (id, status) => apiClient.patch(`/admin-users/${id}/status`, { status }),
  getAdminUserPermissions: (id) => apiClient.get(`/admin-users/${id}/permissions`),
  updateAdminUserPermissions: (id, matrix, reason) =>
    apiClient.put(`/admin-users/${id}/permissions`, { matrix, reason: reason || 'Updated admin permission matrix' }),
  updateAdminUser: async () => {
    throw { code: 'NOT_SUPPORTED', message: 'Edit admin details from Staff management.' };
  },
};

const list = (res) => ({ data: res.data || [], total: res.data?.length ?? 0 });

/** Price rules (paise), coupons and the coupon sandbox, all served by /api/v1/admin/console. */
export const pricingApiService = {
  getPricingRules: ({ search, status } = {}) =>
    apiClient.get('/pricing/rules', { params: { search: search || undefined, status: status && status !== 'ALL' ? status : undefined } }).then(list),
  addPricingRule: (rule) => apiClient.post('/pricing/rules', rule),
  updatePricingRuleStatus: (id, status, reason) => apiClient.patch(`/pricing/rules/${id}/status`, { status, reason }),
  getCoupons: ({ search, active } = {}) =>
    apiClient.get('/coupons', { params: { search: search || undefined, active: active !== undefined && active !== 'ALL' ? String(active) : undefined } }).then(list),
  createCoupon: (coupon) => apiClient.post('/coupons', coupon),
  updateCouponStatus: (id, isActive, reason) => apiClient.patch(`/coupons/${id}/status`, { isActive, reason }),
  validateCoupon: ({ code, cartTotalPaise = 0, priorOrders = 0, deliveryFeePaise }) =>
    apiClient.post('/coupons/test', { code, cartTotalPaise, priorOrders, deliveryFeePaise }).then((res) => res.data),
};

export const campaignsApiService = {
  getCampaigns: ({ status, search } = {}) =>
    apiClient.get('/campaigns', { params: { status: status && status !== 'ALL' ? status : undefined, search: search || undefined } }).then(list),
  createCampaign: (campaign) => apiClient.post('/campaigns', campaign),
  updateCampaign: (id, data) => apiClient.patch(`/campaigns/${id}`, data),
  repushCampaign: (id, reason) => apiClient.post(`/campaigns/${id}/repush`, { reason }),
  deleteCampaign: (id, reason) => apiClient.delete(`/campaigns/${id}`, { data: reason ? { reason } : undefined }),
  updateCampaignStatus: (id, status, reason) => apiClient.patch(`/campaigns/${id}/status`, { status, reason }),
  sendTestPush: ({ title, body, target = 'CUSTOMERS', deepLink = '/notifications' }) =>
    apiClient.post('/notifications/test-push', { title, body, target, deepLink }).then((res) => res.data || res),
};

/** Settings sections: general, operational, finance (paise), notifications. */
export const settingsApiService = {
  getSettings: () => apiClient.get('/settings'),
  updateSettings: (section, data) => apiClient.patch(`/settings/${section}`, data),
};

/**
 * Invoice legal details (seller name, GSTIN, FSSAI, ...). Mounted at /api/v1/admin/invoice-config
 * (outside the console API); same admin auth (adminOnly: SUPER_ADMIN, ORGANIZATION_ADMIN).
 * GET -> { business, kitchens, warnings }; PUT replaces the business details and returns the same.
 */
export const invoiceConfigApiService = {
  getInvoiceConfig: () => apiClient.get(`${ADMIN_ROOT_URL}/invoice-config`),
  updateInvoiceConfig: (data) => apiClient.put(`${ADMIN_ROOT_URL}/invoice-config`, data),
};
