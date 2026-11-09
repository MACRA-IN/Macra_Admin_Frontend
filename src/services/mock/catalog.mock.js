import { mockDishes, mockCategories, mockAuditLogs } from './mockStore';

const SIMULATED_LATENCY_MS = 250;

export const catalogMockService = {
  async getDishes({ categoryId, status, search, kitchenId } = {}) {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    let filtered = [...mockDishes];

    if (categoryId && categoryId !== 'ALL') {
      filtered = filtered.filter((d) => d.categoryId === categoryId);
    }
    if (status && status !== 'ALL') {
      filtered = filtered.filter((d) => d.status === status);
    }
    if (kitchenId && kitchenId !== 'ALL') {
      filtered = filtered.filter((d) => d.kitchenAvailability[kitchenId]?.available);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (d) => d.name.toLowerCase().includes(q) || d.categoryName.toLowerCase().includes(q)
      );
    }
    return { success: true, data: filtered };
  },

  async getDishById(dishId) {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const dish = mockDishes.find((d) => d.id === dishId);
    if (!dish) throw { code: 'DISH_NOT_FOUND', message: 'Dish not found' };
    return { success: true, data: dish };
  },

  async createDish(dishData, actorName = 'Admin User') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const newDish = {
      ...dishData,
      id: `dish-${Date.now()}`,
      status: dishData.status || 'DRAFT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockDishes.unshift(newDish);

    mockAuditLogs.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: 'usr_admin',
      actorName,
      role: 'ADMIN',
      action: 'CREATE_DISH',
      entityType: 'DISH',
      entityId: newDish.id,
      cityId: 'ALL',
      reason: 'Created new dish recipe in catalog',
      beforeState: null,
      afterState: newDish,
    });

    return { success: true, data: newDish };
  },

  async updateDish(dishId, updateData, actorName = 'Admin User') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const dishIndex = mockDishes.findIndex((d) => d.id === dishId);
    if (dishIndex === -1) throw { code: 'DISH_NOT_FOUND', message: 'Dish not found' };

    const beforeState = { ...mockDishes[dishIndex] };
    mockDishes[dishIndex] = {
      ...mockDishes[dishIndex],
      ...updateData,
      updatedAt: new Date().toISOString(),
    };

    mockAuditLogs.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: 'usr_admin',
      actorName,
      role: 'ADMIN',
      action: 'UPDATE_DISH',
      entityType: 'DISH',
      entityId: dishId,
      cityId: 'ALL',
      reason: 'Updated dish specifications / pricing',
      beforeState,
      afterState: mockDishes[dishIndex],
    });

    return { success: true, data: mockDishes[dishIndex] };
  },

  async publishDish(dishId, reason, actorName = 'Admin User') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const dish = mockDishes.find((d) => d.id === dishId);
    if (!dish) throw { code: 'DISH_NOT_FOUND', message: 'Dish not found' };

    const beforeState = { status: dish.status };
    dish.status = 'PUBLISHED';
    dish.updatedAt = new Date().toISOString();

    mockAuditLogs.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: 'usr_admin',
      actorName,
      role: 'ADMIN',
      action: 'PUBLISH_DISH',
      entityType: 'DISH',
      entityId: dishId,
      cityId: 'ALL',
      reason,
      beforeState,
      afterState: { status: 'PUBLISHED' },
    });

    return { success: true, data: dish };
  },

  async getCategories() {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    return { success: true, data: [...mockCategories] };
  },
};

