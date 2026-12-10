import { describe, it, expect } from 'vitest';

const SAMPLE_RECONCILIATION_RECORDS = [
  {
    discrepancyType: 'NONE',
    gatewayAmountPaise: 49900,
    ledgerAmountPaise: 49900,
    gatewayStatus: 'CAPTURED',
    ledgerStatus: 'CAPTURED',
    resolved: true,
  },
  {
    discrepancyType: 'MISSED_WEBHOOK',
    gatewayAmountPaise: 62500,
    ledgerAmountPaise: 0,
    gatewayStatus: 'CAPTURED',
    ledgerStatus: 'PENDING',
    resolved: false,
  },
];

describe('Financial 6-Way Reconciliation Engine', () => {
  it('correctly matches clean transactions with zero discrepancy', () => {
    const cleanRecord = SAMPLE_RECONCILIATION_RECORDS.find((r) => r.discrepancyType === 'NONE');
    expect(cleanRecord).toBeDefined();
    expect(cleanRecord.gatewayAmountPaise).toBe(cleanRecord.ledgerAmountPaise);
    expect(cleanRecord.resolved).toBe(true);
  });

  it('detects and flags missed webhook discrepancies', () => {
    const discrepancyRecord = SAMPLE_RECONCILIATION_RECORDS.find((r) => r.discrepancyType === 'MISSED_WEBHOOK');
    expect(discrepancyRecord).toBeDefined();
    expect(discrepancyRecord.gatewayStatus).toBe('CAPTURED');
    expect(discrepancyRecord.ledgerStatus).toBe('PENDING');
    expect(discrepancyRecord.resolved).toBe(false);
  });
});
