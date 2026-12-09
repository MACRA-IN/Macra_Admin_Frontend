// Mock Services
import { ordersMockService } from './mock/orders.mock';
import { catalogMockService } from './mock/catalog.mock';
import { dashboardMockService } from './mock/dashboard.mock';
import { kitchensMockService } from './mock/kitchens.mock';
import { raidersMockService } from './mock/raiders.mock';
import { expansionMockService } from './mock/expansion.mock';
import { financeMockService } from './mock/finance.mock';
import { supportMockService } from './mock/support.mock';
import { auditMockService } from './mock/audit.mock';
import { customersMockService } from './mock/customers.mock';
import { pricingMockService } from './mock/pricing.mock';
import { campaignsMockService } from './mock/campaigns.mock';
import { adminUsersMockService } from './mock/adminUsers.mock';
import { settingsMockService } from './mock/settings.mock';

// API Services (Prepared for Stage B)
import { ordersApiService } from './api/orders.api';
import { catalogApiService } from './api/catalog.api';
import { dashboardApiService } from './api/dashboard.api';
import { kitchensApiService } from './api/kitchens.api';
import { raidersApiService } from './api/raiders.api';
import { expansionApiService } from './api/expansion.api';
import { financeApiService } from './api/finance.api';
import { supportApiService } from './api/support.api';
import { auditApiService } from './api/audit.api';
import {
  customersApiService,
  adminUsersApiService,
  pricingApiService,
  campaignsApiService,
  settingsApiService,
} from './api/people.api';

// Toggle between Mock and API layers
const isMock = process.env.EXPO_PUBLIC_USE_MOCK !== 'false';

// 14 Core Business Module Services
export const ordersService = isMock ? ordersMockService : ordersApiService;
export const catalogService = isMock ? catalogMockService : catalogApiService;
export const dashboardService = isMock ? dashboardMockService : dashboardApiService;
export const kitchensService = isMock ? kitchensMockService : kitchensApiService;
export const raidersService = isMock ? raidersMockService : raidersApiService;
export const expansionService = isMock ? expansionMockService : expansionApiService;
export const financeService = isMock ? financeMockService : financeApiService;
export const supportService = isMock ? supportMockService : supportApiService;
export const auditService = isMock ? auditMockService : auditApiService;
export const customersService = isMock ? customersMockService : customersApiService;
export const pricingService = isMock ? pricingMockService : pricingApiService;
export const campaignsService = isMock ? campaignsMockService : campaignsApiService;
export const adminUsersService = isMock ? adminUsersMockService : adminUsersApiService;
export const settingsService = isMock ? settingsMockService : settingsApiService;
