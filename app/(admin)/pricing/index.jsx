import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { catalogService, pricingService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { Modal } from '../../../src/components/common/Modal';
import { PageHeader } from '../../../src/components/common/PageHeader';
import { FilterBar } from '../../../src/components/common/FilterBar';
import { useToast } from '../../../src/components/common/Toast';
import { Tag, Plus, Search, Edit } from 'lucide-react';

export default function PricingIndexPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [selectedDishId, setSelectedDishId] = useState('');
  const [selectedCityId, setSelectedCityId] = useState('hyd-01');
  const [newPriceRupees, setNewPriceRupees] = useState('349');

  const { data: dishesData, isLoading } = useQuery({
    queryKey: ['dishesList'],
    queryFn: () => catalogService.getDishes(),
  });

  const { data: pricingRulesData } = useQuery({
    queryKey: ['pricingRules'],
    queryFn: () => pricingService.getPricingRules(),
  });

  const dishes = dishesData?.data || [];
  const rules = pricingRulesData?.data || [];

  const addRuleMutation = useMutation({
    mutationFn: (rule) => pricingService.addPricingRule(rule),
    onSuccess: () => {
      queryClient.invalidateQueries(['pricingRules']);
      addToast({
        type: 'success',
        title: 'Pricing Rule Added',
        message: 'City-specific pricing rule is now active in the catalog ledger.',
      });
      setIsRuleModalOpen(false);
    },
  });

  const handleCreateRule = (e) => {
    e.preventDefault();
    const dish = dishes.find((d) => d.id === selectedDishId) || dishes[0];
    if (!dish) return;

    addRuleMutation.mutate({
      dishId: dish.id,
      dishName: dish.name,
      cityId: selectedCityId,
      cityName: selectedCityId === 'hyd-01' ? 'Hyderabad' : 'Bengaluru',
      kitchenId: 'ALL',
      basePricePaise: Math.round(parseFloat(newPriceRupees) * 100),
      effectiveFrom: new Date().toISOString().split('T')[0],
      effectiveTo: '2026-12-31',
    });
  };

  const filteredDishes = dishes.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="Pricing & coupons"
        subtitle="Configure dish base prices, city price differentials, and discount coupon rules"
        actions={
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Button
              variant="outline"
              leftIcon={<Plus size={15} />}
              onClick={() => {
                if (dishes.length > 0) setSelectedDishId(dishes[0].id);
                setIsRuleModalOpen(true);
              }}
            >
              Add price rule
            </Button>
            <Button
              variant="primary"
              leftIcon={<Tag size={15} />}
              onClick={() => router.push('/pricing/coupons')}
            >
              Coupons & sandbox
            </Button>
          </div>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search dish price specifications..."
        totalCount={filteredDishes.length}
      />

      <div style={{ backgroundColor: 'var(--surface, #FFFFFF)', padding: '16px', borderRadius: 'var(--radius-md, 12px)', border: '1px solid var(--border, #E5E7EB)', boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border, #E5E7EB)', textAlign: 'left', color: 'var(--text-muted, #6B7280)', fontSize: '12px', backgroundColor: 'var(--surface-alt, #F9FAFB)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Dish</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Category</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Base price</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Tax slab</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Effective from</th>
                <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 500 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDishes.map((dish) => (
                <tr key={dish.id} style={{ borderBottom: '1px solid var(--border, #E5E7EB)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>{dish.name}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)' }}>{dish.categoryName}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>
                    {formatCurrency(dish.basePrice)}
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)', fontVariantNumeric: 'tabular-nums' }}>{dish.taxRatePercent || 5}% GST</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)' }}>
                    {formatDate(dish.createdAt || new Date(), 'date')}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => router.push(`/catalog/${dish.id}`)}
                    >
                      Edit price
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add City Price Rule Modal */}
      <Modal
        isOpen={isRuleModalOpen}
        onClose={() => setIsRuleModalOpen(false)}
        title="Add City Specific Pricing Tier"
      >
        <form onSubmit={handleCreateRule} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Select
            label="Select Dish"
            value={selectedDishId}
            onChange={(e) => setSelectedDishId(e.target.value)}
            required
          >
            {dishes.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} (Base: {formatCurrency(d.basePrice)})
              </option>
            ))}
          </Select>

          <Select
            label="Operating City"
            value={selectedCityId}
            onChange={(e) => setSelectedCityId(e.target.value)}
            required
          >
            <option value="hyd-01">Hyderabad (HYD)</option>
            <option value="blr-01">Bengaluru (BLR)</option>
          </Select>

          <Input
            label="Tier Price (₹ INR)"
            type="number"
            step="1"
            value={newPriceRupees}
            onChange={(e) => setNewPriceRupees(e.target.value)}
            required
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
            <Button variant="ghost" onClick={() => setIsRuleModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={addRuleMutation.isPending}>
              Save Pricing Rule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
