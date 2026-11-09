import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { mockCoupons } from '../../../src/services/mock/mockStore';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { Switch } from '../../../src/components/forms/Switch';
import { useToast } from '../../../src/components/common/Toast';
import { ArrowLeft, Save } from 'lucide-react';

export default function CreateCouponPage() {
  const router = useRouter();
  const { addToast } = useToast();

  const [code, setCode] = useState('');
  const [type, setType] = useState('PERCENTAGE');
  const [value, setValue] = useState('15');
  const [maxDiscountRupees, setMaxDiscountRupees] = useState('100');
  const [minOrderRupees, setMinOrderRupees] = useState('300');
  const [usageLimitPerUser, setUsageLimitPerUser] = useState('1');
  const [isActive, setIsActive] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code.trim()) return;

    const newCoupon = {
      id: `coup-${Date.now()}`,
      code: code.trim().toUpperCase(),
      type,
      value: type === 'PERCENTAGE' ? parseFloat(value) : Math.round(parseFloat(value) * 100),
      maxDiscountPaise: Math.round(parseFloat(maxDiscountRupees || '0') * 100),
      minOrderPaise: Math.round(parseFloat(minOrderRupees || '0') * 100),
      usageLimitPerUser: parseInt(usageLimitPerUser || '1'),
      totalUsageCount: 0,
      isActive,
      effectiveFrom: new Date().toISOString(),
      expiresAt: '2026-12-31T23:59:59Z',
    };

    mockCoupons.unshift(newCoupon);
    addToast({
      type: 'success',
      title: 'Coupon Created',
      message: `Coupon ${newCoupon.code} configured successfully.`,
    });
    router.replace('/pricing/coupons');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '640px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeft size={16} />
        </Button>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
          Create Promotional Coupon
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          backgroundColor: 'var(--surface)',
          padding: '24px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <Input
          label="Coupon Code"
          required
          placeholder="e.g. SUMMERFIT20"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Select
            label="Discount Type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="FLAT_AMOUNT">Flat Amount (₹)</option>
          </Select>

          <Input
            label={type === 'PERCENTAGE' ? 'Discount Percentage (%)' : 'Discount Amount (₹)'}
            required
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Input
            label="Minimum Order Value (₹)"
            type="number"
            value={minOrderRupees}
            onChange={(e) => setMinOrderRupees(e.target.value)}
          />

          <Input
            label="Maximum Discount Cap (₹)"
            type="number"
            value={maxDiscountRupees}
            onChange={(e) => setMaxDiscountRupees(e.target.value)}
          />
        </div>

        <Input
          label="Usage Limit Per Customer"
          type="number"
          value={usageLimitPerUser}
          onChange={(e) => setUsageLimitPerUser(e.target.value)}
        />

        <div style={{ marginTop: '8px' }}>
          <Switch
            label="Activate Immediately"
            checked={isActive}
            onChange={setIsActive}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
          <Button variant="outline" type="button" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" leftIcon={<Save size={16} />}>
            Create Coupon
          </Button>
        </div>
      </form>
    </div>
  );
}

