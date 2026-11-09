import { ordersMockService } from './mock/orders.mock';
import { ordersApiService } from './api/orders.api';
import { catalogMockService } from './mock/catalog.mock';
import { catalogApiService } from './api/catalog.api';
import { dashboardMockService } from './mock/dashboard.mock';
import { dashboardApiService } from './api/dashboard.api';
import { kitchensMockService } from './mock/kitchens.mock';
import { kitchensApiService } from './api/kitchens.api';
import { raidersMockService } from './mock/raiders.mock';
import { raidersApiService } from './api/raiders.api';
import { expansionMockService } from './mock/expansion.mock';
import { expansionApiService } from './api/expansion.api';
import { financeMockService } from './mock/finance.mock';
import { financeApiService } from './api/finance.api';
import { supportMockService } from './mock/support.mock';
import { supportApiService } from './api/support.api';
import { auditMockService } from './mock/audit.mock';
import { auditApiService } from './api/audit.api';

// By default in Stage A, use mock services
const isMock = process.env.EXPO_PUBLIC_USE_MOCK !== 'false';

export const ordersService = isMock ? ordersMockService : ordersApiService;
export const catalogService = isMock ? catalogMockService : catalogApiService;
export const dashboardService = isMock ? dashboardMockService : dashboardApiService;
export const kitchensService = isMock ? kitchensMockService : kitchensApiService;
export const raidersService = isMock ? raidersMockService : raidersApiService;
export const expansionService = isMock ? expansionMockService : expansionApiService;
export const financeService = isMock ? financeMockService : financeApiService;
export const supportService = isMock ? supportMockService : supportApiService;
export const auditService = isMock ? auditMockService : auditApiService;

