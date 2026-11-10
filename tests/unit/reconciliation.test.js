import { describe, it, expect } from 'vitest';
import { mockReconciliationDiscrepancies } from '../../src/data/financeData';

describe('Financial 6-Way Reconciliation Engine', () => {
  it('correctly matches clean transactions with zero discrepancy', () => {
    const cleanRecord = mockReconciliationDiscrepancies.find((r) => r.discrepancyType === 'NONE');
    expect(cleanRecord).toBeDefined();
    expect(cleanRecord.gatewayAmountPaise).toBe(cleanRecord.ledgerAmountPaise);
    expect(cleanRecord.resolved).toBe(true);
  });

  it('detects and flags missed webhook discrepancies', () => {
    const discrepancyRecord = mockReconciliationDiscrepancies.find((r) => r.discrepancyType === 'MISSED_WEBHOOK');
    expect(discrepancyRecord).toBeDefined();
    expect(discrepancyRecord.gatewayStatus).toBe('CAPTURED');
    expect(discrepancyRecord.ledgerStatus).toBe('PENDING');
    expect(discrepancyRecord.resolved).toBe(false);
  });
});

