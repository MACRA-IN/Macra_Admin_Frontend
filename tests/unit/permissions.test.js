import { describe, it, expect } from 'vitest';
import { can } from '../../src/permissions/can';
import { inCityScope } from '../../src/permissions/cityScope';
import { ROLES } from '../../src/config/roles';

describe('Permission System (can)', () => {
  const superAdmin = { role: ROLES.SUPER_ADMIN, cityIds: ['*'] };
  const opsManager = { role: ROLES.OPERATIONS_MANAGER, cityIds: ['hyd-01'] };
  const financeManager = { role: ROLES.FINANCE_MANAGER, cityIds: ['*'] };
  const supportManager = { role: ROLES.SUPPORT_MANAGER, cityIds: ['hyd-01', 'blr-01'] };

  it('allows Super Admin unrestricted access across all actions', () => {
    expect(can(superAdmin, 'orders', 'cancel')).toBe(true);
    expect(can(superAdmin, 'finance', 'refund')).toBe(true);
    expect(can(superAdmin, 'catalog', 'publish')).toBe(true);
    expect(can(superAdmin, 'adminUsers', 'delete')).toBe(true);
  });

  it('permits Operations Manager to edit orders but restricts financial refunds and admin users', () => {
    expect(can(opsManager, 'orders', 'edit')).toBe(true);
    expect(can(opsManager, 'kitchens', 'approve')).toBe(true);
    expect(can(opsManager, 'finance', 'refund')).toBe(false);
    expect(can(opsManager, 'adminUsers', 'view')).toBe(false);
  });

  it('permits Finance Manager to refund and export but restricts kitchen operations and admin accounts', () => {
    expect(can(financeManager, 'finance', 'refund')).toBe(true);
    expect(can(financeManager, 'finance', 'export')).toBe(true);
    expect(can(financeManager, 'kitchens', 'approve')).toBe(false);
    expect(can(financeManager, 'adminUsers', 'create')).toBe(false);
  });

  it('permits Support Manager to manage tickets and view customers while prohibiting cancellations', () => {
    expect(can(supportManager, 'support', 'edit')).toBe(true);
    expect(can(supportManager, 'customers', 'view')).toBe(true);
    expect(can(supportManager, 'orders', 'cancel')).toBe(false);
  });
});

describe('City Scoping (inCityScope)', () => {
  const hydOps = { role: ROLES.OPERATIONS_MANAGER, cityIds: ['hyd-01'] };
  const superAdmin = { role: ROLES.SUPER_ADMIN, cityIds: ['*'] };

  it('enforces regional city restrictions', () => {
    expect(inCityScope(hydOps, 'hyd-01')).toBe(true);
    expect(inCityScope(hydOps, 'blr-01')).toBe(false);
    expect(inCityScope(hydOps, 'ALL')).toBe(false);
  });

  it('allows Super Admin full access to ALL cities', () => {
    expect(inCityScope(superAdmin, 'hyd-01')).toBe(true);
    expect(inCityScope(superAdmin, 'blr-01')).toBe(true);
    expect(inCityScope(superAdmin, 'ALL')).toBe(true);
  });
});

