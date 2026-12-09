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
import { Tag, Plus } from 'lucide-react';
import { StatusBadge } from '../../../src/components/common/StatusBadge';

export default function PricingIndexPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [selectedDishId, setSelectedDishId] = useState('');
  const [newPriceRupees, setNewPriceRupees] = useState('');
  const [surgePriceRupees, setSurgePriceRupees] = useState('');
  const [effectiveFrom, setEffectiveFrom] = useState('');
  const [effectiveTo, setEffectiveTo] = useState('');
  const [ruleReason, setRuleReason] = useState('');

  const { data: dishesData, isLoading } = useQuery({
    queryKey: ['dishesList'],
    queryFn: () => catalogService.getDishes(),
  });

  const { data: pricingRulesData, isLoading: rulesLoading, isError: rulesError, refetch: refetchRules } = useQuery({
    queryKey: ['pricingRules'],
    queryFn: () => pricingService.getPricingRules(),
  });

  const dishes = dishesData?.data || [];
  const rules = pricingRulesData?.data || [];
  // A live rule overrides the catalogue price at checkout.
  const livePrice = new Map(rules.filter((r) => r.isLive).map((r) => [r.dishId, r.basePricePaise]));

  const addRuleMutation = useMutation({
    mutationFn: (rule) => pricingService.addPricingRule(rule),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricingRules'] });
      addToast({ type: 'success', title: 'Price rule saved', message: 'Customers are charged this price while the rule is live.' });
      setIsRuleModalOpen(false);
    },
    onError: (err) => addToast({ type: 'error', title: 'Not saved', message: err?.message || 'The price rule could not be saved.' }),
  });

  const ruleStatusMutation = useMutation({
    mutationFn: ({ id, status }) => pricingService.updatePricingRuleStatus(id, status, status === 'INACTIVE' ? 'Price rule switched off' : 'Price rule switched on'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pricingRules'] }),
    onError: (err) => addToast({ type: 'error', title: 'Not updated', message: err?.message || 'Could not change the rule.' }),
  });

  const openRuleModal = (dish) => {
    const target = dish || dishes[0];
    if (!target) return;
    setSelectedDishId(target.id);
    setNewPriceRupees(String(Math.round((target.basePrice || 0) / 100)));
    setSurgePriceRupees('');
    setEffectiveFrom(new Date().toISOString().slice(0, 10));
    setEffectiveTo('');
    setRuleReason('');
    setIsRuleModalOpen(true);
  };

  const handleCreateRule = (e) => {
    e.preventDefault();
    const price = Math.round(parseFloat(newPriceRupees) * 100);
    if (!selectedDishId || !(price > 0)) return;
    const surge = surgePriceRupees ? Math.round(parseFloat(surgePriceRupees) * 100) : null;
    addRuleMutation.mutate({
      dishId: selectedDishId,
      basePricePaise: price,
      surgePricePaise: surge && surge > 0 ? surge : null,
      kitchenId: 'ALL',
      // Dates are taken as IST midnight.
      effectiveFrom: effectiveFrom ? `${effectiveFrom}T00:00:00+05:30` : undefined,
      effectiveTo: effectiveTo ? `${effectiveTo}T00:00:00+05:30` : null,
      reason: ruleReason || undefined,
    });
  };

  const filteredDishes = dishes.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()));
  const th = { padding: '12px 16px', fontWeight: 500 };
  const td = { padding: '12px 16px', color: 'var(--text-body, #374151)' };
  const card = { backgroundColor: 'var(--surface, #FFFFFF)', padding: '16px', borderRadius: 'var(--radius-md, 12px)', border: '1px solid var(--border, #E5E7EB)', boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))' };
  const headRow = { borderBottom: '1px solid var(--border, #E5E7EB)', textAlign: 'left', color: 'var(--text-muted, #6B7280)', fontSize: '12px', backgroundColor: 'var(--surface-alt, #F9FAFB)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="Pricing & coupons"
        subtitle="Dish prices charged at checkout, time-boxed price rules, and discount coupons"
        actions={
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Button variant="outline" leftIcon={<Plus size={15} />} onClick={() => openRuleModal()} disabled={!dishes.length}>
              Add price rule
            </Button>
            <Button variant="primary" leftIcon={<Tag size={15} />} onClick={() => router.push('/pricing/coupons')}>
              Coupons & sandbox
            </Button>
          </div>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search dishes..."
        totalCount={filteredDishes.length}
      />

      <section style={card} aria-label="Dish prices">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
            <thead>
              <tr style={headRow}>
                <th style={th}>Dish</th>
                <th style={th}>Category</th>
                <th style={th}>Catalogue price</th>
                <th style={th}>Charged now</th>
                <th style={{ ...th, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} style={{ ...td, textAlign: 'center' }}>Loading dishes…</td></tr>
              ) : filteredDishes.length === 0 ? (
                <tr><td colSpan={5} style={{ ...td, textAlign: 'center' }}>No dishes found.</td></tr>
              ) : (
                filteredDishes.map((dish) => {
                  const override = livePrice.get(dish.id);
                  return (
                    <tr key={dish.id} style={{ borderBottom: '1px solid var(--border, #E5E7EB)' }}>
                      <td style={{ ...td, fontWeight: 600, color: 'var(--text-strong, #111827)' }}>{dish.name}</td>
                      <td style={td}>{dish.categoryName}</td>
                      <td style={{ ...td, fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(dish.basePrice)}</td>
                      <td style={{ ...td, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                        {formatCurrency(override ?? dish.basePrice)}
                        {override != null ? <span style={{ marginLeft: 6, fontSize: 11, color: 'var(--pink-700)' }}>price rule</span> : null}
                      </td>
                      <td style={{ ...td, textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 8 }}>
                          <Button size="sm" variant="outline" onClick={() => openRuleModal(dish)}>Add rule</Button>
                          <Button size="sm" variant="ghost" onClick={() => router.push(`/catalog/${dish.id}`)}>Edit dish</Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section style={card} aria-label="Price rules">
        <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: 12 }}>Price rules</h2>
        {rulesError ? (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ color: 'var(--danger)' }}>Price rules could not be loaded.</span>
            <Button size="sm" variant="outline" onClick={() => refetchRules()}>Retry</Button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
              <thead>
                <tr style={headRow}>
                  <th style={th}>Dish</th>
                  <th style={th}>Price</th>
                  <th style={th}>Surge price</th>
                  <th style={th}>From</th>
                  <th style={th}>Until</th>
                  <th style={th}>Status</th>
                  <th style={{ ...th, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rulesLoading ? (
                  <tr><td colSpan={7} style={{ ...td, textAlign: 'center' }}>Loading price rules…</td></tr>
                ) : rules.length === 0 ? (
                  <tr><td colSpan={7} style={{ ...td, textAlign: 'center' }}>No price rules yet. Dishes are charged their catalogue price.</td></tr>
                ) : (
                  rules.map((rule) => (
                    <tr key={rule.id} style={{ borderBottom: '1px solid var(--border, #E5E7EB)' }}>
                      <td style={{ ...td, fontWeight: 600 }}>{rule.dishName}</td>
                      <td style={{ ...td, fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(rule.basePricePaise)}</td>
                      <td style={{ ...td, fontVariantNumeric: 'tabular-nums' }}>{rule.surgePricePaise ? formatCurrency(rule.surgePricePaise) : '—'}</td>
                      <td style={td}>{formatDate(rule.effectiveFrom, 'date')}</td>
                      <td style={td}>{rule.effectiveTo ? formatDate(rule.effectiveTo, 'date') : 'No end date'}</td>
                      <td style={td}>
                        <StatusBadge variant={rule.isLive ? 'success' : rule.status === 'ACTIVE' ? 'info' : 'muted'}>
                          {rule.isLive ? 'Live' : rule.status === 'ACTIVE' ? 'Scheduled / ended' : 'Off'}
                        </StatusBadge>
                      </td>
                      <td style={{ ...td, textAlign: 'right' }}>
                        <Button
                          size="sm"
                          variant="outline"
                          isLoading={ruleStatusMutation.isPending && ruleStatusMutation.variables?.id === rule.id}
                          onClick={() => ruleStatusMutation.mutate({ id: rule.id, status: rule.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' })}
                        >
                          {rule.status === 'ACTIVE' ? 'Switch off' : 'Switch on'}
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal isOpen={isRuleModalOpen} onClose={() => setIsRuleModalOpen(false)} title="Add price rule">
        <form onSubmit={handleCreateRule} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Select label="Dish" value={selectedDishId} onChange={(e) => setSelectedDishId(e.target.value)} required>
            {dishes.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} (catalogue {formatCurrency(d.basePrice)})
              </option>
            ))}
          </Select>
          <Input label="Price (₹)" type="number" min="1" step="1" value={newPriceRupees} onChange={(e) => setNewPriceRupees(e.target.value)} required />
          <Input
            label="Surge price (₹, optional — used only while surge pricing is on in Settings)"
            type="number"
            min="1"
            step="1"
            value={surgePriceRupees}
            onChange={(e) => setSurgePriceRupees(e.target.value)}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Starts on" type="date" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} required />
            <Input label="Ends on (optional)" type="date" value={effectiveTo} onChange={(e) => setEffectiveTo(e.target.value)} />
          </div>
          <Input label="Reason (for the audit log)" value={ruleReason} onChange={(e) => setRuleReason(e.target.value)} placeholder="e.g. Weekend offer" />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
            <Button variant="ghost" type="button" onClick={() => setIsRuleModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" isLoading={addRuleMutation.isPending}>Save price rule</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
