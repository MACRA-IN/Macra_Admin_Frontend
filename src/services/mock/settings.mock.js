import { mockSettings } from '../../data/settingsData';

/**
 * Ecosystem Settings Mock Service
 */
export const settingsMockService = {
  async getSettings() {
    await new Promise((r) => setTimeout(r, 100));
    return { data: { ...mockSettings } };
  },

  async updateSettings(section, data) {
    await new Promise((r) => setTimeout(r, 200));
    if (mockSettings[section]) {
      mockSettings[section] = { ...mockSettings[section], ...data };
    }
    return { data: { ...mockSettings } };
  },
};

