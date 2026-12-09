import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { pricingService } from '../../../src/services';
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

  const queryClient = useQueryClient();
  const [description, setDescription] = useState('');
  const [firstOrderOnly, setFirstOrderOnly] = useState(false);
  const [totalUsageLimit, setTotalUsageLimit] = useState('');
  const [expiresOn, setExpiresOn] = useState('');

  const createMutation = useMutation({
    mutationFn: (coupon) => pricingService.createCoupon(coupon),
    onSuccess: (_res, coupon) => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      addToast({ type: 'success', title: 'Coupon created', message: `${coupon.code} can now be used at checkout.` });
      router.replace('/pricing/coupons');
    },
    onError: (err) => addToast({ type: 'error', title: 'Not created', message: err?.message || 'The coupon could not be created.' }),
  });

  const toPaise = (rupees) => (rupees === '' || rupees == null ? null : Math.round(parseFloat(rupees) * 100));
  const toInt = (v) => (v === '' || v == null ? null : parseInt(v, 10));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    createMutation.mutate({
      code: code.trim().toUpperCase(),
      type,
      value: type === 'PERCENTAGE' ? Math.round(parseFloat(value || '0')) : type === 'FREE_DELIVERY' ? 0 : toPaise(value) || 0,
      maxDiscountPaise: toPaise(maxDiscountRupees) || null,
      minOrderPaise: toPaise(minOrderRupees) || 0,
      usageLimitPerUser: toInt(usageLimitPerUser),
      totalUsageLimit: toInt(totalUsageLimit),
      firstOrderOnly,
      isActive,
      description: description.trim() || undefined,
      expiresAt: expiresOn ? `${expiresOn}T23:59:59+05:30` : null,
    });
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
            <option value="FREE_DELIVERY">Free Delivery</option>
          </Select>

          {type !== 'FREE_DELIVERY' ? (
            <Input
              label={type === 'PERCENTAGE' ? 'Discount Percentage (%)' : 'Discount Amount (₹)'}
              required
              type="number"
              min="1"
              max={type === 'PERCENTAGE' ? '100' : undefined}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          ) : (
            <div style={{ fontSize: 13, color: 'var(--text-muted)', alignSelf: 'end', paddingBottom: 10 }}>Waives the delivery fee.</div>
          )}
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

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Input
            label="Usage Limit Per Customer (blank = unlimited)"
            type="number"
            min="1"
            value={usageLimitPerUser}
            onChange={(e) => setUsageLimitPerUser(e.target.value)}
          />
          <Input
            label="Total Usage Limit (blank = unlimited)"
            type="number"
            min="1"
            value={totalUsageLimit}
            onChange={(e) => setTotalUsageLimit(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Input label="Expires On (optional)" type="date" value={expiresOn} onChange={(e) => setExpiresOn(e.target.value)} />
          <Input label="Description shown to customers" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. 15% off on orders above ₹300" />
        </div>

        <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Switch label="First order only" checked={firstOrderOnly} onChange={setFirstOrderOnly} />
          <Switch label="Activate Immediately" checked={isActive} onChange={setIsActive} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
          <Button variant="outline" type="button" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" leftIcon={<Save size={16} />} isLoading={createMutation.isPending}>
            Create Coupon
          </Button>
        </div>
      </form>
    </div>
  );
}

