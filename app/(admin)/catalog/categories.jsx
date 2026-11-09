import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { catalogService } from '../../../src/services';
import { mockCategories } from '../../../src/services/mock/mockStore';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Modal } from '../../../src/components/common/Modal';
import { useToast } from '../../../src/components/common/Toast';
import { ArrowLeft, Plus, Edit2, Trash2 } from 'lucide-react';

export default function CategoriesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['categoriesList'],
    queryFn: () => catalogService.getCategories(),
  });

  const categories = data?.data || mockCategories;

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    mockCategories.push({
      id: `cat-${Date.now()}`,
      name: newCatName.trim(),
      slug: newCatName.toLowerCase().replace(/\s+/g, '-'),
      count: 0,
      sortOrder: mockCategories.length + 1,
    });
    queryClient.invalidateQueries(['categoriesList']);
    addToast({ type: 'success', title: 'Category Created', message: `${newCatName} added to catalog.` });
    setNewCatName('');
    setIsAddModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
          leftIcon={<Plus size={16} />}
          onClick={() => setIsAddModalOpen(true)}
        >
          Add Category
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
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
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
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <Button size="sm" variant="ghost">
                    <Edit2 size={14} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Meal Category"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddCategory} disabled={!newCatName.trim()}>
              Create Category
            </Button>
          </>
        }
      >
        <Input
          label="Category Name"
          required
          placeholder="e.g. Artisanal Sourdough Sandwiches"
          value={newCatName}
          onChange={(e) => setNewCatName(e.target.value)}
        />
      </Modal>
    </div>
  );
}

