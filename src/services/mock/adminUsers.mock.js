import { mockAdminUsers } from '../../data/adminUsersData';

/**
 * Admin Users & RBAC Mock Service
 */
export const adminUsersMockService = {
  async getAdminUsers({ role, search } = {}) {
    await new Promise((r) => setTimeout(r, 100));
    let result = [...mockAdminUsers];

    if (role && role !== 'ALL') {
      result = result.filter((u) => u.role === role);
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }

    return { data: result, total: result.length };
  },

  async getAdminUserById(id) {
    await new Promise((r) => setTimeout(r, 100));
    const user = mockAdminUsers.find((u) => u.id === id);
    if (!user) throw new Error('User not found');
    return { data: user };
  },

  async createAdminUser(data) {
    await new Promise((r) => setTimeout(r, 200));
    const newUser = {
      ...data,
      id: `adm-${Date.now().toString().slice(-4)}`,
      status: 'ACTIVE',
      lastActiveAt: 'Never',
      createdAt: new Date().toISOString(),
    };
    mockAdminUsers.push(newUser);
    return { data: newUser };
  },

  async updateUserStatus(id, status) {
    await new Promise((r) => setTimeout(r, 150));
    const user = mockAdminUsers.find((u) => u.id === id);
    if (!user) throw new Error('User not found');
    user.status = status;
    return { data: user };
  },

  async updateAdminUser(id, data) {
    await new Promise((r) => setTimeout(r, 150));
    const index = mockAdminUsers.findIndex((u) => u.id === id);
    if (index === -1) throw new Error('User not found');
    mockAdminUsers[index] = { ...mockAdminUsers[index], ...data };
    return { data: mockAdminUsers[index] };
  },
};

