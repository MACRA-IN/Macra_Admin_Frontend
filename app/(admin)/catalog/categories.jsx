import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogService } from '../../../src/services';
import { Button } from '../../../src/components/common/Button';
import { Modal } from '../../../src/components/common/Modal';
import { useToast } from '../../../src/components/common/Toast';
import { Input } from '../../../src/components/forms/Input';
import { Textarea } from '../../../src/components/forms/Textarea';
import { ArrowLeft, Plus } from 'lucide-react';

export default function CategoriesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('0');

  const { data, isLoading } = useQuery({
    queryKey: ['categoriesList'],
    queryFn: () => catalogService.getCategories(),
  });

  const categories = data?.data || [];

  const createMutation = useMutation({
    mutationFn: (payload) => catalogService.createCategory(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['categoriesList'] });
      addToast({
        type: 'success',
        title: 'Category Created',
        message: `${res.data?.name || name} is ready to use in your menu.`,
      });
      setIsAddOpen(false);
      setName('');
      setDescription('');
      setSortOrder('0');
    },
    onError: (err) => {
      const detail = Array.isArray(err?.details) && err.details[0]?.message;
      addToast({ type: 'danger', title: 'Could not create category', message: detail || err?.message || 'Request failed.' });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      addToast({ type: 'danger', title: 'Invalid name', message: 'Category name must be at least 2 characters.' });
      return;
    }
    const orderNum = Number(sortOrder);
    createMutation.mutate({
      name: name.trim(),
      ...(description.trim() ? { description: description.trim() } : {}),
      sortOrder: Number.isFinite(orderNum) && orderNum >= 0 ? Math.trunc(orderNum) : 0,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
              Meal Categories
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              Organize dishes into customer-facing nutritional taxonomy.
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus size={15} />}
          onClick={() => setIsAddOpen(true)}
        >
          Add category
        </Button>
      </div>

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>ORDER</th>
              <th style={{ padding: '12px 16px' }}>CATEGORY NAME</th>
              <th style={{ padding: '12px 16px' }}>SLUG</th>
              <th style={{ padding: '12px 16px' }}>ACTIVE DISHES</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={4} style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading categories...
                </td>
              </tr>
            )}
            {!isLoading && categories.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No categories found yet. Click &ldquo;Add category&rdquo; to create your first meal category.
                </td>
              </tr>
            )}
            {categories.map((cat, index) => (
              <tr key={cat.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 16px', color: 'var(--text-muted)', width: '60px' }}>
                  #{index + 1}
                </td>
                <td style={{ padding: '12px 16px', fontWeight: 600 }}>{cat.name}</td>
                <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{cat.slug}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ backgroundColor: 'var(--pink-50)', color: 'var(--pink-700)', padding: '2px 8px', borderRadius: '999px', fontSize: '12px', fontWeight: 600 }}>
                    {cat.count || 0} recipes
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add Meal Category"
        maxWidth="460px"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Category Name"
            placeholder="e.g. High-Protein Bowls"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Textarea
            label="Description (optional)"
            rows={2}
            placeholder="Balanced high-protein meals..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Input
            label="Sort Order"
            type="number"
            min="0"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
            <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createMutation.isPending}>
              Create Category
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

