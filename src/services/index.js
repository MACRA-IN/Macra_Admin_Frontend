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
  invoiceConfigApiService,
} from './api/people.api';

// 14 Core Business Module Services (connected directly to live backend API)
export const ordersService = ordersApiService;
export const catalogService = catalogApiService;
export const dashboardService = dashboardApiService;
export const kitchensService = kitchensApiService;
export const raidersService = raidersApiService;
export const expansionService = expansionApiService;
export const financeService = financeApiService;
export const supportService = supportApiService;
export const auditService = auditApiService;
export const customersService = customersApiService;
export const pricingService = pricingApiService;
export const campaignsService = campaignsApiService;
export const adminUsersService = adminUsersApiService;
export const settingsService = settingsApiService;
export const invoiceConfigService = invoiceConfigApiService;
