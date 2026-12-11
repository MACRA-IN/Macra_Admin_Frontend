import React, { useState, useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { catalogService, kitchensService } from '../../../src/services';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { Textarea } from '../../../src/components/forms/Textarea';
import { Switch } from '../../../src/components/forms/Switch';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { useToast } from '../../../src/components/common/Toast';
import { useAuth } from '../../../src/auth/AuthContext';
import { ArrowLeft, Save, Trash2, Plus } from 'lucide-react';

export default function EditDishPage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { addToast } = useToast();

  const { data: dishData, isLoading } = useQuery({
    queryKey: ['dishDetail', id],
    queryFn: () => catalogService.getDishById(id),
    enabled: !!id,
  });

  const { data: categoriesRes } = useQuery({
    queryKey: ['categoriesList'],
    queryFn: () => catalogService.getCategories(),
  });
  const categories = categoriesRes?.data || [];

  const { data: kitchensRes } = useQuery({
    queryKey: ['kitchensList'],
    queryFn: () => kitchensService.getKitchens(),
  });
  const kitchens = kitchensRes?.data || [];

  const dish = dishData?.data;

  // Form State
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [basePriceRupees, setBasePriceRupees] = useState('');
  const [taxRatePercent, setTaxRatePercent] = useState('5');
  const [status, setStatus] = useState('DRAFT');

  // Nutrition
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [fiber, setFiber] = useState('');

  // Ingredients
  const [ingredients, setIngredients] = useState([]);
  const [kitchenAvailability, setKitchenAvailability] = useState({});

  useEffect(() => {
    if (dish) {
      setName(dish.name || '');
      setCategoryId(dish.categoryId || '');
      setDescription(dish.description || '');
      setImageUrl(dish.images?.[0] || '');
      setBasePriceRupees(String((dish.basePrice || 0) / 100));
      setTaxRatePercent(String(dish.taxRatePercent || 5));
      setStatus(dish.status || 'DRAFT');
      setCalories(String(dish.nutrition?.calories || 0));
      setProtein(String(dish.nutrition?.protein || 0));
      setCarbs(String(dish.nutrition?.carbs || 0));
      setFats(String(dish.nutrition?.fats || 0));
      setFiber(String(dish.nutrition?.fiber || 0));
      setIngredients(dish.ingredients || []);
      setKitchenAvailability(
        Object.entries(dish.kitchenAvailability || {}).reduce((acc, [kId, val]) => {
          acc[kId] = val.available;
          return acc;
        }, {})
      );
    }
  }, [dish]);

  const safeInt = (val) => {
    const n = Number.parseInt(val || '0', 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };

  const updateMutation = useMutation({
    mutationFn: () => {
      if (name.trim().length < 2) {
        throw new Error('Dish name must be at least 2 characters.');
      }
      if (!categoryId) {
        throw new Error('Please select a Meal Category.');
      }
      const priceRupees = Number.parseFloat(basePriceRupees || '0');
      if (!Number.isFinite(priceRupees) || priceRupees < 0) {
        throw new Error('Enter a valid base price in Rupees (0 or greater).');
      }
      const trimmedImage = imageUrl.trim();
      if (trimmedImage && !/^https?:\/\//i.test(trimmedImage) && !/^data:image\//i.test(trimmedImage)) {
        throw new Error('Image URL must start with https:// or http:// (or use Upload).');
      }

      const payload = {
        name: name.trim(),
        categoryId,
        description: description.trim() || undefined,
        ...(trimmedImage ? { images: [trimmedImage] } : {}),
        basePrice: Math.round(priceRupees * 100),
        status,
        nutrition: {
          calories: safeInt(calories),
          protein: safeInt(protein),
          carbs: safeInt(carbs),
          fats: safeInt(fats),
          fiber: safeInt(fiber),
        },
        ingredients,
        kitchenAvailability: Object.entries(kitchenAvailability).reduce((acc, [kId, isAvail]) => {
          acc[kId] = { available: Boolean(isAvail) };
          return acc;
        }, {}),
      };
      return catalogService.updateDish(id, payload, `${user?.firstName} ${user?.lastName}`);
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['dishesList'] });
      queryClient.invalidateQueries({ queryKey: ['dishDetail', id] });
      addToast({ type: 'success', title: 'Dish Updated', message: `${res.data.name} changes saved.` });
      router.back();
    },
    onError: (err) => {
      const detail = Array.isArray(err?.details) && err.details[0]
        ? `${err.details[0].field ? `${err.details[0].field}: ` : ''}${err.details[0].message}`
        : null;
      addToast({ type: 'danger', title: 'Update Failed', message: detail || err.message || 'Validation failed.' });
    },
  });

  if (isLoading || !dish) {
    return <div style={{ padding: '32px', textAlign: 'center' }}>Loading dish specifications...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-strong)' }}>
                Edit {dish.name}
              </h1>
              <StatusBadge variant={dish.status === 'PUBLISHED' ? 'success' : 'warning'}>
                {dish.status}
              </StatusBadge>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="primary"
            leftIcon={<Save size={16} />}
            onClick={() => updateMutation.mutate()}
            isLoading={updateMutation.isPending}
          >
            Save Changes
          </Button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Basic Info */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Basic Information</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <Input label="Dish Name" value={name} onChange={(e) => setName(e.target.value)} />
              <Select label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                {categories.length === 0 ? (
                  <option value={categoryId || ''}>{categoryId || 'No categories loaded'}</option>
                ) : (
                  categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))
                )}
              </Select>
              <Textarea label="Description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>

          {/* Pricing & Nutrition */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Pricing & Macros</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <Input label="Base Price (₹)" type="number" value={basePriceRupees} onChange={(e) => setBasePriceRupees(e.target.value)} />
              <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="DRAFT">Draft</option>
                <option value="PENDING_REVIEW">Pending Review</option>
                <option value="PUBLISHED">Published</option>
              </Select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
              <Input label="Calories" value={calories} onChange={(e) => setCalories(e.target.value)} />
              <Input label="Protein (g)" value={protein} onChange={(e) => setProtein(e.target.value)} />
              <Input label="Carbs (g)" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
              <Input label="Fats (g)" value={fats} onChange={(e) => setFats(e.target.value)} />
              <Input label="Fiber (g)" value={fiber} onChange={(e) => setFiber(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Right Sidebar: Kitchen Availability */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Kitchen Availability</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {kitchens.length === 0 && (
                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  No cloud kitchens loaded from backend.
                </div>
              )}
              {kitchens.map((k) => (
                <div key={k.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>{k.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{k.cityName || k.address || k.id}</div>
                  </div>
                  <Switch
                    checked={!!kitchenAvailability[k.id]}
                    onChange={(checked) => setKitchenAvailability({ ...kitchenAvailability, [k.id]: checked })}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

