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
      addToast({ type: 'danger', title: 'Publish Failed', message: err.message });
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Menu & Catalog Management
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Curate macro recipes, set nutritional specifications, and manage kitchen-level price overrides.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="outline"
            onClick={() => router.push('/catalog/categories')}
          >
            Manage Categories
          </Button>
          <Button
            variant="primary"
            leftIcon={<Plus size={16} />}
            onClick={() => router.push('/catalog/new')}
          >
            Add New Dish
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
          backgroundColor: 'var(--surface)',
          padding: '16px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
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
        <div style={{ display: 'flex', border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden' }}>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            style={{
              padding: '6px 12px',
              border: 'none',
              background: viewMode === 'grid' ? 'var(--pink-50)' : 'transparent',
              color: viewMode === 'grid' ? 'var(--pink-700)' : 'var(--text-muted)',
              cursor: 'pointer',
            }}
            aria-label="Grid view"
          >
            <LayoutGrid size={18} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            style={{
              padding: '6px 12px',
              border: 'none',
              background: viewMode === 'list' ? 'var(--pink-50)' : 'transparent',
              color: viewMode === 'list' ? 'var(--pink-700)' : 'var(--text-muted)',
              cursor: 'pointer',
            }}
            aria-label="List view"
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '20px',
          }}
        >
          {dishes.map((dish) => (
            <div
              key={dish.id}
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-card)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ height: '180px', position: 'relative', backgroundColor: 'var(--surface-alt)' }}>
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
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  {dish.categoryName}
                </span>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-strong)', marginTop: '4px', marginBottom: '8px' }}>
                  {dish.name}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-body)', lineHeight: '1.4', flex: 1 }}>
                  {dish.description}
                </p>

                {/* Macro summary */}
                <div style={{ display: 'flex', gap: '12px', margin: '14px 0', fontSize: '12px', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
                  <span>🔥 {dish.nutrition?.calories || 0} kcal</span>
                  <span>💪 {dish.nutrition?.protein || 0}g protein</span>
                  <span>🥑 {dish.nutrition?.fats || 0}g fats</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--pink-700)' }}>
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
                      <Edit size={14} /> Edit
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
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={{ padding: '12px 16px' }}>DISH</th>
                <th style={{ padding: '12px 16px' }}>CATEGORY</th>
                <th style={{ padding: '12px 16px' }}>CALORIES</th>
                <th style={{ padding: '12px 16px' }}>BASE PRICE</th>
                <th style={{ padding: '12px 16px' }}>STATUS</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {dishes.map((dish) => (
                <tr key={dish.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{dish.name}</td>
                  <td style={{ padding: '12px 16px' }}>{dish.categoryName}</td>
                  <td style={{ padding: '12px 16px' }}>{dish.nutrition?.calories} kcal</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700 }}>{formatCurrency(dish.basePrice)}</td>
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

