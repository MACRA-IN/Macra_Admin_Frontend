import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { catalogService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { useToast } from '../../../src/components/common/Toast';
import { Plus, Search, LayoutGrid, List, CheckCircle2, Edit } from 'lucide-react';

export default function CatalogIndexPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [viewMode, setViewMode] = useState('grid');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [search, setSearch] = useState('');

  // Publish Dialog State
  const [publishModalDish, setPublishModalDish] = useState(null);

  const { data: dishesData, isLoading } = useQuery({
    queryKey: ['dishesList', selectedCategory, selectedStatus, search],
    queryFn: () =>
      catalogService.getDishes({
        categoryId: selectedCategory,
        status: selectedStatus,
        search,
      }),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categoriesList'],
    queryFn: () => catalogService.getCategories(),
  });

  const publishMutation = useMutation({
    mutationFn: ({ dishId, reason }) => catalogService.publishDish(dishId, reason),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['dishesList']);
      addToast({
        type: 'success',
        title: 'Dish Published',
        message: `${res.data.name} is now live in the customer User App.`,
      });
      setPublishModalDish(null);
    },
    onError: (err) => {
      const detail = Array.isArray(err?.details) && err.details[0]?.message;
      addToast({ type: 'danger', title: 'Publish Failed', message: detail || err.message || 'Request failed.' });
    },
  });

  const dishes = dishesData?.data || [];
  const categories = categoriesData?.data || [];

  const getStatusVariant = (st) => {
    switch (st) {
      case 'PUBLISHED': return 'success';
      case 'PENDING_REVIEW': return 'warning';
      case 'DRAFT': return 'info';
      case 'UNAVAILABLE': return 'danger';
      default: return 'muted';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--text-strong, #111827)', letterSpacing: '-0.01em' }}>
            Menu & catalog
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted, #6B7280)' }}>
            Curate macro recipes, set nutritional specifications, and manage kitchen-level price overrides
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="outline"
            onClick={() => router.push('/catalog/categories')}
          >
            Manage categories
          </Button>
          <Button
            variant="primary"
            leftIcon={<Plus size={16} />}
            onClick={() => router.push('/catalog/new')}
          >
            Add dish
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          backgroundColor: 'var(--surface, #FFFFFF)',
          padding: '14px 16px',
          borderRadius: 'var(--radius-md, 12px)',
          border: '1px solid var(--border, #E5E7EB)',
          boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
        }}
      >
        <div style={{ display: 'flex', gap: '12px', flex: 1, flexWrap: 'wrap' }}>
          <div style={{ width: '280px' }}>
            <Input
              placeholder="Search dishes or ingredients..."
              leftIcon={<Search size={16} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ width: '200px' }}>
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>

          <div style={{ width: '180px' }}>
            <Select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="PENDING_REVIEW">Pending Review</option>
              <option value="DRAFT">Draft</option>
              <option value="UNAVAILABLE">Unavailable</option>
            </Select>
          </div>
        </div>

        {/* View Toggle */}
        <div style={{ display: 'flex', backgroundColor: 'var(--surface-alt, #F3F4F6)', padding: '2px', borderRadius: '6px', border: '1px solid var(--border, #E5E7EB)' }}>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            style={{
              padding: '6px 10px',
              border: 'none',
              borderRadius: '4px',
              background: viewMode === 'grid' ? '#FFFFFF' : 'transparent',
              color: viewMode === 'grid' ? 'var(--text-strong, #111827)' : 'var(--text-muted, #6B7280)',
              boxShadow: viewMode === 'grid' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            aria-label="Grid view"
          >
            <LayoutGrid size={16} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            style={{
              padding: '6px 10px',
              border: 'none',
              borderRadius: '4px',
              background: viewMode === 'list' ? '#FFFFFF' : 'transparent',
              color: viewMode === 'list' ? 'var(--text-strong, #111827)' : 'var(--text-muted, #6B7280)',
              boxShadow: viewMode === 'list' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            aria-label="List view"
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '16px',
          }}
        >
          {dishes.map((dish) => (
            <div
              key={dish.id}
              style={{
                backgroundColor: 'var(--surface, #FFFFFF)',
                border: '1px solid var(--border, #E5E7EB)',
                borderRadius: 'var(--radius-md, 12px)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ height: '180px', position: 'relative', backgroundColor: 'var(--surface-alt, #F9FAFB)' }}>
                <img
                  src={dish.images[0]}
                  alt={dish.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  loading="lazy"
                />
                <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
                  <StatusBadge variant={getStatusVariant(dish.status)}>
                    {dish.status}
                  </StatusBadge>
                </div>
              </div>

              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted, #6B7280)', fontWeight: 500 }}>
                  {dish.categoryName}
                </span>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-strong, #111827)', marginTop: '4px', marginBottom: '6px' }}>
                  {dish.name}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-body, #374151)', lineHeight: '1.4', flex: 1 }}>
                  {dish.description}
                </p>

                {/* Macro summary - Clean metrics without emoji decoration */}
                <div style={{ display: 'flex', gap: '16px', margin: '14px 0', fontSize: '12px', color: 'var(--text-muted, #6B7280)', borderTop: '1px solid var(--border, #E5E7EB)', paddingTop: '10px', fontVariantNumeric: 'tabular-nums' }}>
                  <span><strong style={{ color: 'var(--text-strong, #111827)' }}>{dish.nutrition?.calories || 0}</strong> kcal</span>
                  <span><strong style={{ color: 'var(--text-strong, #111827)' }}>{dish.nutrition?.protein || 0}g</strong> protein</span>
                  <span><strong style={{ color: 'var(--text-strong, #111827)' }}>{dish.nutrition?.fats || 0}g</strong> fats</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>
                    {formatCurrency(dish.basePrice)}
                  </span>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {dish.status !== 'PUBLISHED' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setPublishModalDish(dish)}
                      >
                        Publish
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => router.push(`/catalog/${dish.id}`)}
                    >
                      Edit
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div style={{ backgroundColor: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E5E7EB)', borderRadius: 'var(--radius-md, 12px)', overflowX: 'auto', boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border, #E5E7EB)', textAlign: 'left', color: 'var(--text-muted, #6B7280)', fontSize: '12px', backgroundColor: 'var(--surface-alt, #F9FAFB)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Dish</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Category</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Calories</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Base price</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 500 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {dishes.map((dish) => (
                <tr key={dish.id} style={{ borderBottom: '1px solid var(--border, #E5E7EB)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>{dish.name}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)' }}>{dish.categoryName}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)', fontVariantNumeric: 'tabular-nums' }}>{dish.nutrition?.calories} kcal</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(dish.basePrice)}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <StatusBadge variant={getStatusVariant(dish.status)}>
                      {dish.status}
                    </StatusBadge>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <Button size="sm" variant="outline" onClick={() => router.push(`/catalog/${dish.id}`)}>
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reason-Required Dish Publish Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!publishModalDish}
        onClose={() => setPublishModalDish(null)}
        title={`Publish ${publishModalDish?.name}?`}
        description="Publishing will advance the recipe status to PUBLISHED, making it available for selection across eligible cloud kitchen facilities."
        confirmLabel="Publish Dish"
        confirmVariant="primary"
        requireReason={true}
        reasonPlaceholder="Mandatory QA / Chef approval reason..."
        isLoading={publishMutation.isPending}
        onConfirm={(reason) => {
          publishMutation.mutate({
            dishId: publishModalDish.id,
            reason,
          });
        }}
      />
    </div>
  );
}

