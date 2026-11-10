import { mockCampaigns } from '../../data/campaignsData';

/**
 * Marketing & Notification Campaigns Mock Service
 */
export const campaignsMockService = {
  async getCampaigns({ cityId, search, status } = {}) {
    await new Promise((r) => setTimeout(r, 120));
    let result = [...mockCampaigns];

    if (cityId && cityId !== 'ALL') {
      result = result.filter((c) => c.cityId === cityId || c.cityId === 'ALL');
    }

    if (status && status !== 'ALL') {
      result = result.filter((c) => c.status === status);
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter((c) => c.title.toLowerCase().includes(q) || c.message.toLowerCase().includes(q));
    }

    return { data: result, total: result.length };
  },

  async createCampaign(campaign) {
    await new Promise((r) => setTimeout(r, 200));
    const newCampaign = {
      ...campaign,
      id: `cmp-${Date.now().toString().slice(-4)}`,
      status: campaign.status || 'SCHEDULED',
      sentCount: 0,
      deliveredCount: 0,
      openedCount: 0,
      clickedCount: 0,
      conversionsCount: 0,
      createdAt: new Date().toISOString(),
    };
    mockCampaigns.unshift(newCampaign);
    return { data: newCampaign };
  },

  async updateCampaignStatus(id, status) {
    await new Promise((r) => setTimeout(r, 150));
    const campaign = mockCampaigns.find((c) => c.id === id);
    if (!campaign) throw new Error('Campaign not found');
    campaign.status = status;
    return { data: campaign };
  },
};

