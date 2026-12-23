import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pricingService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { Switch } from '../../../src/components/forms/Switch';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { useToast } from '../../../src/components/common/Toast';
import { ArrowLeft, Plus, Play, CheckCircle2, XCircle, Tag } from 'lucide-react';

export default function CouponsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: couponsData, isLoading, isError, refetch } = useQuery({
    queryKey: ['coupons'],
    queryFn: () => pricingService.getCoupons(),
  });
  const coupons = couponsData?.data || [];

  // Sandbox state: runs the server's real coupon rules against a sample basket.
  const [sandboxCode, setSandboxCode] = useState('');
  const [sampleCartRupees, setSampleCartRupees] = useState('450');
  const [userPriorOrders, setUserPriorOrders] = useState('0');
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);
  const selectedCode = sandboxCode || coupons[0]?.code || '';

  const statusMutation = useMutation({
    mutationFn: ({ id, active }) => pricingService.updateCouponStatus(id, active, active ? 'Coupon switched on' : 'Coupon switched off'),
    onSuccess: (_res, { active }) => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      addToast({ type: 'info', title: 'Coupon updated', message: `Coupon is now ${active ? 'active' : 'inactive'}.` });
    },
    onError: (err) => addToast({ type: 'error', title: 'Not updated', message: err?.message || 'Could not change the coupon.' }),
  });

  const toggleCouponActive = (id, active) => statusMutation.mutate({ id, active });

  const handleRunSandbox = async () => {
    if (!selectedCode) return;
    const cartPaise = Math.round(parseFloat(sampleCartRupees || '0') * 100);
    setTesting(true);
    try {
      const result = await pricingService.validateCoupon({
        code: selectedCode,
        cartTotalPaise: cartPaise,
        priorOrders: parseInt(userPriorOrders || '0', 10),
      });
      setTestResult({
        isValid: Boolean(result?.valid),
        cartPaise,
        discountPaise: result?.discountPaise || 0,
        finalPayablePaise: cartPaise - (result?.discountPaise || 0),
        reason: result?.message || (result?.valid ? 'Coupon applies.' : 'Coupon does not apply.'),
      });
    } catch (err) {
      setTestResult({ isValid: false, reason: err?.message || 'The coupon could not be tested.' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
              Promotional Coupons & Rules Engine
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              Configure marketing campaign codes and verify discount logic in the sandbox.
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus size={16} />}
          onClick={() => router.push('/pricing/coupon-new')}
        >
          Create Coupon
        </Button>
      </div>

      {/* Grid: Coupon List Left, Test Sandbox Right */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1.2fr', gap: '24px' }}>
        {/* Coupon Table */}
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>
            Active & Scheduled Coupons
          </div>
          <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={{ padding: '10px 14px' }}>CODE</th>
                <th style={{ padding: '10px 14px' }}>DISCOUNT</th>
                <th style={{ padding: '10px 14px' }}>MIN ORDER</th>
                <th style={{ padding: '10px 14px' }}>USED</th>
                <th style={{ padding: '10px 14px' }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} style={{ padding: '14px', textAlign: 'center' }}>Loading coupons…</td></tr>
              ) : isError ? (
                <tr><td colSpan={5} style={{ padding: '14px', textAlign: 'center' }}>
                  Coupons could not be loaded. <Button size="sm" variant="outline" onClick={() => refetch()}>Retry</Button>
                </td></tr>
              ) : coupons.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '14px', textAlign: 'center', color: 'var(--text-muted)' }}>No coupons yet. Create one to offer a discount at checkout.</td></tr>
              ) : coupons.map((coupon) => (
                <tr key={coupon.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--pink-700)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Tag size={14} /> {coupon.code}
                    </div>
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    {coupon.type === 'PERCENTAGE'
                      ? `${coupon.value}%${coupon.maxDiscountPaise ? ` (max ${formatCurrency(coupon.maxDiscountPaise)})` : ''}`
                      : coupon.type === 'FREE_DELIVERY'
                        ? 'Free delivery'
                        : formatCurrency(coupon.value)}
                    {coupon.firstOrderOnly ? <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First order only</div> : null}
                    {coupon.expiresAt ? <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Until {formatDate(coupon.expiresAt, 'date')}</div> : null}
                  </td>
                  <td style={{ padding: '12px 14px' }}>{formatCurrency(coupon.minOrderPaise)}</td>
                  <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>
                    {coupon.totalUsageCount}{coupon.totalUsageLimit ? ` / ${coupon.totalUsageLimit}` : ''} orders
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <Switch
                      disabled={statusMutation.isPending}
                      checked={coupon.isActive}
                      onChange={(checked) => toggleCouponActive(coupon.id, checked)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>

        {/* Sandbox Panel */}
        <div
          style={{
            backgroundColor: 'var(--surface)',
            border: '2px dashed var(--pink-300)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-strong)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Play size={18} color="var(--pink-500)" /> Coupon Rule Validation Sandbox
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Runs the same coupon rules checkout uses against a sample basket. Usage limits are counted from real orders.
            </p>
          </div>

          <Select
            label="Select Coupon to Test"
            value={selectedCode}
            onChange={(e) => setSandboxCode(e.target.value)}
          >
            {coupons.map((c) => (
              <option key={c.id} value={c.code}>{c.code} ({c.type})</option>
            ))}
          </Select>

          <Input
            label="Sample Cart Value (₹)"
            type="number"
            value={sampleCartRupees}
            onChange={(e) => setSampleCartRupees(e.target.value)}
          />

          <Input
            label="Customer Prior Order Count"
            type="number"
            value={userPriorOrders}
            onChange={(e) => setUserPriorOrders(e.target.value)}
          />

          <Button
            variant="primary"
            leftIcon={<Play size={14} />}
            onClick={handleRunSandbox}
            isLoading={testing}
            disabled={!selectedCode}
          >
            Evaluate Discount Engine
          </Button>

          {/* Test Evaluation Result Card */}
          {testResult && (
            <div
              style={{
                marginTop: '8px',
                padding: '14px',
                borderRadius: '8px',
                backgroundColor: testResult.isValid ? 'var(--success-bg)' : 'var(--danger-bg)',
                border: '1px solid',
                borderColor: testResult.isValid ? '#BBF7D0' : '#FECACA',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '14px', color: testResult.isValid ? 'var(--success)' : 'var(--danger)' }}>
                {testResult.isValid ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                {testResult.isValid ? 'Rule Evaluation Passed' : 'Validation Error / Rejected'}
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-body)', marginTop: '4px' }}>
                {testResult.reason}
              </p>

              {testResult.isValid && (
                <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', borderTop: '1px solid rgba(0,0,0,0.1)', paddingTop: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Initial Cart:</span>
                    <span>{formatCurrency(testResult.cartPaise)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)', fontWeight: 600 }}>
                    <span>Calculated Discount:</span>
                    <span>-{formatCurrency(testResult.discountPaise)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '14px' }}>
                    <span>Final Payable:</span>
                    <span style={{ color: 'var(--pink-700)' }}>{formatCurrency(testResult.finalPayablePaise)}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

