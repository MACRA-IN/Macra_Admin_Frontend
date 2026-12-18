import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogService } from '../../../src/services';
import { Button } from '../../../src/components/common/Button';
import { Modal } from '../../../src/components/common/Modal';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { useToast } from '../../../src/components/common/Toast';
import { Input } from '../../../src/components/forms/Input';
import { Textarea } from '../../../src/components/forms/Textarea';
import { Switch } from '../../../src/components/forms/Switch';
import { ImageUploader } from '../../../src/components/forms/ImageUploader';
import { ArrowLeft, Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';

export default function CategoriesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);

  const { data, isLoading } = useQuery({
    queryKey: ['categoriesList'],
    queryFn: () => catalogService.getCategories(),
  });

  const categories = data?.data || [];

  const resetForm = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setImageUrl('');
    setSortOrder('0');
    setIsActive(true);
    setIsFormOpen(false);
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setImageUrl('');
    setSortOrder(String(categories.length));
    setIsActive(true);
    setIsFormOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setName(cat.name || '');
    setDescription(cat.description || '');
    setImageUrl(cat.imageUrl || '');
    setSortOrder(String(cat.sortOrder ?? 0));
    setIsActive(cat.isActive !== false);
    setIsFormOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: (payload) => catalogService.createCategory(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['categoriesList'] });
      addToast({
        type: 'success',
        title: 'Category Created',
        message: `${res.data?.name || name} is ready to use in your menu.`,
      });
      resetForm();
    },
    onError: (err) => {
      const detail = Array.isArray(err?.details) && err.details[0]?.message;
      addToast({ type: 'danger', title: 'Could not create category', message: detail || err?.message || 'Request failed.' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => catalogService.updateCategory(id, payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['categoriesList'] });
      addToast({
        type: 'success',
        title: 'Category Updated',
        message: `${res.data?.name || name} has been updated.`,
      });
      resetForm();
    },
    onError: (err) => {
      const detail = Array.isArray(err?.details) && err.details[0]?.message;
      addToast({ type: 'danger', title: 'Could not update category', message: detail || err?.message || 'Request failed.' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => catalogService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categoriesList'] });
      addToast({
        type: 'success',
        title: 'Category Deleted',
        message: `${deleteTarget?.name || 'Category'} has been removed.`,
      });
      setDeleteTarget(null);
    },
    onError: (err) => {
      addToast({
        type: 'danger',
        title: 'Could not delete category',
        message: err?.message || 'Remove or reassign dishes in this category first.',
      });
      setDeleteTarget(null);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      addToast({ type: 'danger', title: 'Invalid name', message: 'Category name must be at least 2 characters.' });
      return;
    }
    const orderNum = Number(sortOrder);
    const trimmedImage = imageUrl.trim();
    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      imageUrl: trimmedImage || null,
      sortOrder: Number.isFinite(orderNum) && orderNum >= 0 ? Math.trunc(orderNum) : 0,
      isActive,
    };

    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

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
          onClick={openCreateModal}
        >
          Add category
        </Button>
      </div>

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>IMAGE</th>
              <th style={{ padding: '12px 16px' }}>ORDER</th>
              <th style={{ padding: '12px 16px' }}>CATEGORY NAME</th>
              <th style={{ padding: '12px 16px' }}>SLUG</th>
              <th style={{ padding: '12px 16px' }}>STATUS</th>
              <th style={{ padding: '12px 16px' }}>ACTIVE DISHES</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={7} style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading categories...
                </td>
              </tr>
            )}
            {!isLoading && categories.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No categories found yet. Click &ldquo;Add category&rdquo; to create your first meal category.
                </td>
              </tr>
            )}
            {categories.map((cat, index) => (
              <tr key={cat.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 16px', width: '68px' }}>
                  {cat.imageUrl ? (
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '1px solid var(--border)',
                        display: 'block',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--surface-alt)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-muted)',
                      }}
                      title="No category image uploaded"
                    >
                      <ImageIcon size={18} />
                    </div>
                  )}
                </td>
                <td style={{ padding: '12px 16px', color: 'var(--text-muted)', width: '72px' }}>
                  #{cat.sortOrder ?? index}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ fontWeight: 600, color: 'var(--text-strong)' }}>{cat.name}</div>
                  {cat.description ? (
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {cat.description}
                    </div>
                  ) : null}
                </td>
                <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{cat.slug}</td>
                <td style={{ padding: '12px 16px' }}>
                  <StatusBadge variant={cat.isActive !== false ? 'success' : 'neutral'}>
                    {cat.isActive !== false ? 'Active' : 'Hidden'}
                  </StatusBadge>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ backgroundColor: 'var(--pink-50)', color: 'var(--pink-700)', padding: '2px 8px', borderRadius: '999px', fontSize: '12px', fontWeight: 600 }}>
                    {cat.count || 0} recipes
                  </span>
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Pencil size={13} />}
                      onClick={() => openEditModal(cat)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Trash2 size={13} />}
                      onClick={() => setDeleteTarget(cat)}
                      disabled={deleteMutation.isPending}
                      style={{ color: 'var(--danger)', borderColor: 'var(--border)' }}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isFormOpen}
        onClose={resetForm}
        title={editingCategory ? `Edit "${editingCategory.name}"` : 'Add Meal Category'}
        maxWidth="520px"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Category Name"
            placeholder="e.g. High-Protein Bowls"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <ImageUploader
            label="Category Image"
            value={imageUrl}
            onChange={(val) => setImageUrl(val)}
            onRemove={() => setImageUrl('')}
            hint="Upload square or circular food photo, or paste URL below. PNG, JPG up to 5MB."
          />

          <Input
            label="Or enter Image URL"
            placeholder="https://images.unsplash.com/..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />

          <Textarea
            label="Description (optional)"
            rows={2}
            placeholder="Balanced high-protein meals..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'end' }}>
            <Input
              label="Sort Order"
              type="number"
              min="0"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
            <div style={{ paddingBottom: '8px' }}>
              <Switch
                checked={isActive}
                onChange={setIsActive}
                label={isActive ? 'Visible in app' : 'Hidden'}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
            <Button type="button" variant="ghost" onClick={resetForm} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {editingCategory ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.name || 'category'}"?`}
        description={
          deleteTarget?.count > 0
            ? `This category currently has ${deleteTarget.count} dish${deleteTarget.count === 1 ? '' : 'es'}. Please move or remove those dishes before deleting it.`
            : 'Deleting this category removes it from the customer catalog. This action cannot be undone.'
        }
        confirmLabel="Delete Category"
        confirmVariant="danger"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </div>
  );
}
