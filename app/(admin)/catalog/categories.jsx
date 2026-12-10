import React from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { catalogService } from '../../../src/services';
import { Button } from '../../../src/components/common/Button';
import { NotConnectedNotice } from '../../../src/components/common/NotConnectedNotice';
import { ArrowLeft } from 'lucide-react';

export default function CategoriesPage() {
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ['categoriesList'],
    queryFn: () => catalogService.getCategories(),
  });

  const categories = data?.data || [];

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
      </div>

      <NotConnectedNotice
        feature="Category creation and editing"
        detail="Categories below are loaded live from the backend. Creating or editing categories requires adding a backend write endpoint first."
      />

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
                  No categories found in backend catalog.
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
    </div>
  );
}

