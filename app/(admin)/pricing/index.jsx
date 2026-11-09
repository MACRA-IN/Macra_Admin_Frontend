import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { catalogService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Tag, History, Search } from 'lucide-react';

export default function PricingIndexPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const { data: dishesData, isLoading } = useQuery({
    queryKey: ['dishesList'],
    queryFn: () => catalogService.getDishes(),
  });

  const dishes = dishesData?.data || [];
  const filteredDishes = dishes.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Pricing & Discounts
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Configure base dish pricing, effective-from schedules, and promotional discount coupons.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="primary"
            leftIcon={<Tag size={16} />}
            onClick={() => router.push('/pricing/coupons')}
          >
            Manage Coupons & Sandbox
          </Button>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--surface)', padding: '16px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
        <div style={{ maxWidth: '320px', marginBottom: '16px' }}>
          <Input
            placeholder="Search dish price specifications..."
            leftIcon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={{ padding: '12px 16px' }}>DISH</th>
                <th style={{ padding: '12px 16px' }}>CATEGORY</th>
                <th style={{ padding: '12px 16px' }}>BASE PRICE</th>
                <th style={{ padding: '12px 16px' }}>TAX SLAB</th>
                <th style={{ padding: '12px 16px' }}>EFFECTIVE FROM</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredDishes.map((dish) => (
                <tr key={dish.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{dish.name}</td>
                  <td style={{ padding: '12px 16px' }}>{dish.categoryName}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--pink-700)' }}>
                    {formatCurrency(dish.basePrice)}
                  </td>
                  <td style={{ padding: '12px 16px' }}>{dish.taxRatePercent}% GST</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>
                    {formatDate(dish.createdAt, 'date')}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => router.push(`/catalog/${dish.id}`)}
                    >
                      Change Price
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

