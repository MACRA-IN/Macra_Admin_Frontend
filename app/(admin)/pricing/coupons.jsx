import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { mockCoupons } from '../../../src/services/mock/mockStore';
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
  const { addToast } = useToast();
  const [coupons, setCoupons] = useState(mockCoupons);

  // Sandbox State
  const [sandboxCode, setSandboxCode] = useState('MACRAFIRST');
  const [sampleCartRupees, setSampleCartRupees] = useState('450');
  const [userPriorOrders, setUserPriorOrders] = useState('0');
  const [testResult, setTestResult] = useState(null);

  const toggleCouponActive = (id, active) => {
    setCoupons(
      coupons.map((c) => (c.id === id ? { ...c, isActive: active } : c))
    );
    addToast({
      type: 'info',
      title: 'Coupon Updated',
      message: `Coupon status changed to ${active ? 'Active' : 'Inactive'}.`,
    });
  };

  const handleRunSandbox = () => {
    const coupon = coupons.find((c) => c.code === sandboxCode);
    if (!coupon) {
      setTestResult({
        isValid: false,
        reason: 'Coupon code not found or expired.',
      });
      return;
    }

    if (!coupon.isActive) {
      setTestResult({
        isValid: false,
        reason: 'Coupon is currently inactive.',
      });
      return;
    }

    const cartPaise = Math.round(parseFloat(sampleCartRupees || '0') * 100);
    const priorOrders = parseInt(userPriorOrders || '0');

    // Rule 1: First order only for MACRAFIRST
    if (coupon.code === 'MACRAFIRST' && priorOrders > 0) {
      setTestResult({
        isValid: false,
        reason: 'MACRAFIRST is strictly valid on first order only.',
      });
      return;
    }

    // Rule 2: Minimum order value
    if (cartPaise < coupon.minOrderPaise) {
      setTestResult({
        isValid: false,
        reason: `Cart total (${formatCurrency(cartPaise)}) is below minimum required order (${formatCurrency(coupon.minOrderPaise)}).`,
      });
      return;
    }

    // Calculate discount
    let discountPaise = 0;
    if (coupon.type === 'PERCENTAGE') {
      discountPaise = Math.round((cartPaise * coupon.value) / 100);
      if (coupon.maxDiscountPaise) {
        discountPaise = Math.min(discountPaise, coupon.maxDiscountPaise);
      }
    } else if (coupon.type === 'FLAT_AMOUNT') {
      discountPaise = Math.min(coupon.value, cartPaise);
    }

    const finalPayablePaise = cartPaise - discountPaise;

    setTestResult({
      isValid: true,
      cartPaise,
      discountPaise,
      finalPayablePaise,
      reason: 'All discount rules successfully passed.',
    });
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
              {coupons.map((coupon) => (
                <tr key={coupon.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--pink-700)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Tag size={14} /> {coupon.code}
                    </div>
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    {coupon.type === 'PERCENTAGE'
                      ? `${coupon.value}% (Max ${formatCurrency(coupon.maxDiscountPaise)})`
                      : formatCurrency(coupon.value)}
                  </td>
                  <td style={{ padding: '12px 14px' }}>{formatCurrency(coupon.minOrderPaise)}</td>
                  <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>{coupon.totalUsageCount} orders</td>
                  <td style={{ padding: '12px 14px' }}>
                    <Switch
                      checked={coupon.isActive}
                      onChange={(checked) => toggleCouponActive(coupon.id, checked)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
              Simulate backend calculation against test shopping carts before releasing campaigns.
            </p>
          </div>

          <Select
            label="Select Coupon to Test"
            value={sandboxCode}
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

