import React, { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { catalogService, kitchensService } from '../../../src/services';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { Textarea } from '../../../src/components/forms/Textarea';
import { Switch } from '../../../src/components/forms/Switch';
import { ImageUploader } from '../../../src/components/forms/ImageUploader';
import { Modal } from '../../../src/components/common/Modal';
import { useToast } from '../../../src/components/common/Toast';
import { useAuth } from '../../../src/auth/AuthContext';
import { ArrowLeft, Plus, Trash2, Smartphone, Check, Image as ImageIcon } from 'lucide-react';
import styles from './new.module.css';

export default function AddDishPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [activeSection, setActiveSection] = useState('basic');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isQuickCatOpen, setIsQuickCatOpen] = useState(false);
  const [quickCatName, setQuickCatName] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [basePriceRupees, setBasePriceRupees] = useState('');
  const [taxRatePercent, setTaxRatePercent] = useState('5');

  // Nutrition
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [fiber, setFiber] = useState('');

  // Dynamic Ingredients
  const [ingredients, setIngredients] = useState([
    { id: '1', name: '', quantity: '', unit: 'g', allergen: '' },
  ]);

  // Kitchen Availability
  const [kitchenAvailability, setKitchenAvailability] = useState({});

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

  useEffect(() => {
    if (!categoryId && categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  useEffect(() => {
    if (kitchens.length > 0) {
      setKitchenAvailability((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const k of kitchens) {
          if (next[k.id] === undefined) {
            next[k.id] = k.isActive ?? true;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }
  }, [kitchens]);

  const addIngredientRow = () => {
    setIngredients([
      ...ingredients,
      { id: String(Date.now()), name: '', quantity: '', unit: 'g', allergen: '' },
    ]);
  };

  const removeIngredientRow = (id) => {
    setIngredients(ingredients.filter((i) => i.id !== id));
  };

  const updateIngredient = (id, field, value) => {
    setIngredients(
      ingredients.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    );
  };

  const safeInt = (val) => {
    const n = Number.parseInt(val || '0', 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };
  const safeFloat = (val) => {
    const n = Number.parseFloat(val || '0');
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };

  const quickCategoryMutation = useMutation({
    mutationFn: (catName) => catalogService.createCategory({ name: catName }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['categoriesList'] });
      if (res?.data?.id) setCategoryId(res.data.id);
      addToast({ type: 'success', title: 'Category Created', message: `${res?.data?.name || quickCatName} added.` });
      setQuickCatName('');
      setIsQuickCatOpen(false);
    },
    onError: (err) => {
      const detail = Array.isArray(err?.details) && err.details[0]?.message;
      addToast({ type: 'danger', title: 'Failed to create category', message: detail || err?.message || 'Request failed.' });
    },
  });

  const saveMutation = useMutation({
    mutationFn: (status) => {
      const trimmedName = name.trim();
      if (trimmedName.length < 2) {
        throw new Error('Dish name must be at least 2 characters.');
      }
      if (!categoryId) {
        throw new Error('Please create or select a Meal Category before saving.');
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
        name: trimmedName,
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
        ingredients: ingredients
          .filter((i) => i.name.trim())
          .map((i) => ({
            id: i.id,
            name: i.name.trim(),
            quantity: safeFloat(i.quantity),
            unit: i.unit,
            allergen: i.allergen.trim(),
          })),
        kitchenAvailability: Object.entries(kitchenAvailability).reduce((acc, [kId, isAvail]) => {
          acc[kId] = { available: Boolean(isAvail) };
          return acc;
        }, {}),
      };
      return catalogService.createDish(payload, `${user?.firstName} ${user?.lastName}`);
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['dishesList'] });
      addToast({
        type: 'success',
        title: 'Recipe Saved',
        message: `${res.data.name} saved successfully with status ${res.data.status}.`,
      });
      router.replace('/catalog');
    },
    onError: (err) => {
      const detail = Array.isArray(err?.details) && err.details[0]
        ? `${err.details[0].field ? `${err.details[0].field}: ` : ''}${err.details[0].message}`
        : null;
      addToast({ type: 'danger', title: 'Failed to Save', message: detail || err.message || 'Validation failed.' });
    },
  });

  const sections = [
    { id: 'basic', label: '1. Basic Info' },
    { id: 'media', label: '2. Media' },
    { id: 'ingredients', label: '3. Ingredients' },
    { id: 'nutrition', label: '4. Nutrition' },
    { id: 'pricing', label: '5. Pricing' },
    { id: 'availability', label: '6. Kitchens' },
  ];

  return (
    <div className={styles.page} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Header & Sticky Action Bar */}
      <div
        className={styles.actionBar}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          position: 'sticky',
          top: '72px',
          backgroundColor: 'var(--color-snow)',
          padding: '12px 0',
          zIndex: 30,
        }}
      >
        <div className={styles.titleRow} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()} aria-label="Back">
            <ArrowLeft size={16} />
          </Button>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Create New Macro Dish
          </h1>
        </div>

        <div className={styles.actionButtons} style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="outline"
            onClick={() => setIsPreviewOpen(true)}
            leftIcon={<Smartphone size={16} />}
          >
            User App Preview
          </Button>
          <Button
            variant="secondary"
            onClick={() => saveMutation.mutate('DRAFT')}
            isLoading={saveMutation.isPending}
          >
            Save as Draft
          </Button>
          <Button
            variant="primary"
            onClick={() => saveMutation.mutate('PUBLISHED')}
            isLoading={saveMutation.isPending}
            disabled={!name.trim()}
          >
            Publish Dish
          </Button>
        </div>
      </div>

      {/* Main Layout: Sticky Section Nav Left, Form Right */}
      <div className={styles.layout} style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '24px' }}>
        {/* Section Navigation */}
        <nav
          className={`${styles.sectionNav} macra-tab-scroller`}
          style={{
            position: 'sticky',
            top: '150px',
            alignSelf: 'start',
            backgroundColor: 'var(--surface)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
          aria-label="Form Sections"
        >
          {sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              style={{
                textAlign: 'left',
                padding: '10px 14px',
                borderRadius: '8px',
                border: 'none',
                background: activeSection === sec.id ? 'var(--pink-50)' : 'transparent',
                color: activeSection === sec.id ? 'var(--pink-700)' : 'var(--text-body)',
                fontWeight: activeSection === sec.id ? 600 : 500,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {sec.label}
            </button>
          ))}
        </nav>

        {/* Section Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* 1. Basic Info */}
          <section
            className={styles.section}
            style={{
              backgroundColor: 'var(--surface)',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
              1. Basic Information
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <Input
                label="Dish Name"
                required
                placeholder="e.g. High-Protein Grilled Salmon Bowl"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <Select
                    label="Meal Category"
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                  >
                    {categories.length === 0 ? (
                      <option value="">No categories loaded — create one first</option>
                    ) : (
                      categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))
                    )}
                  </Select>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  leftIcon={<Plus size={14} />}
                  onClick={() => setIsQuickCatOpen(true)}
                >
                  New category
                </Button>
              </div>

              <Textarea
                label="Dish Description"
                required
                rows={3}
                placeholder="Detail ingredients, cooking technique, and macro benefits..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </section>

          {/* 2. Media */}
          <section
            className={styles.section}
            style={{
              backgroundColor: 'var(--surface)',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
              2. Photography & Media
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <ImageUploader
                label="Main Dish Presentation Photo"
                value={imageUrl}
                onChange={(val) => setImageUrl(val)}
                onRemove={() => setImageUrl('')}
                hint="Upload high-res photo or enter URL below. PNG, JPG up to 5MB."
              />
              <Input
                label="Or enter Image URL"
                placeholder="https://images.unsplash.com/..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>
          </section>

          {/* 3. Ingredients */}
          <section
            className={styles.section}
            style={{
              backgroundColor: 'var(--surface)',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600 }}>3. Recipe Ingredients</h2>
              <Button size="sm" variant="outline" leftIcon={<Plus size={14} />} onClick={addIngredientRow}>
                Add Ingredient
              </Button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {ingredients.map((ing) => (
                <div key={ing.id} className={styles.ingredientRow} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div className={styles.ingName} style={{ flex: 3 }}>
                    <Input
                      placeholder="Ingredient name"
                      value={ing.name}
                      onChange={(e) => updateIngredient(ing.id, 'name', e.target.value)}
                    />
                  </div>
                  <div className={styles.ingQty} style={{ flex: 1 }}>
                    <Input
                      placeholder="Qty"
                      type="number"
                      value={ing.quantity}
                      onChange={(e) => updateIngredient(ing.id, 'quantity', e.target.value)}
                    />
                  </div>
                  <div className={styles.ingUnit} style={{ width: '90px' }}>
                    <Select
                      value={ing.unit}
                      onChange={(e) => updateIngredient(ing.id, 'unit', e.target.value)}
                    >
                      <option value="g">grams (g)</option>
                      <option value="ml">ml</option>
                      <option value="piece">piece</option>
                    </Select>
                  </div>
                  <div className={styles.ingAllergen} style={{ flex: 2 }}>
                    <Input
                      placeholder="Allergen (Dairy, Soy, etc.)"
                      value={ing.allergen}
                      onChange={(e) => updateIngredient(ing.id, 'allergen', e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeIngredientRow(ing.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '6px' }}
                    aria-label="Remove ingredient"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Nutrition */}
          <section
            className={styles.section}
            style={{
              backgroundColor: 'var(--surface)',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
              4. Nutritional Specifications
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
              <Input
                label="Calories (kcal)"
                type="number"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
              />
              <Input
                label="Protein (g)"
                type="number"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
              />
              <Input
                label="Carbs (g)"
                type="number"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
              />
              <Input
                label="Fats (g)"
                type="number"
                value={fats}
                onChange={(e) => setFats(e.target.value)}
              />
              <Input
                label="Fiber (g)"
                type="number"
                value={fiber}
                onChange={(e) => setFiber(e.target.value)}
              />
            </div>
          </section>

          {/* 5. Pricing */}
          <section
            className={styles.section}
            style={{
              backgroundColor: 'var(--surface)',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
              5. Base Pricing & Taxes
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <Input
                label="Base Price in Rupees (₹)"
                required
                type="number"
                value={basePriceRupees}
                onChange={(e) => setBasePriceRupees(e.target.value)}
              />
              <Select
                label="Tax Slab"
                value={taxRatePercent}
                onChange={(e) => setTaxRatePercent(e.target.value)}
              >
                <option value="5">5% GST (Restaurant & Cloud Kitchen standard)</option>
                <option value="12">12% GST</option>
                <option value="18">18% GST</option>
              </Select>
            </div>
          </section>

          {/* 6. Kitchens */}
          <section
            className={styles.section}
            style={{
              backgroundColor: 'var(--surface)',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
              6. Cloud Kitchen Availability
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {kitchens.length === 0 && (
                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  No cloud kitchens loaded from backend.
                </div>
              )}
              {kitchens.map((k) => (
                <div
                  key={k.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{k.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{[k.cityName, k.address].filter(Boolean).join(' • ')}</div>
                  </div>
                  <Switch
                    checked={!!kitchenAvailability[k.id]}
                    onChange={(checked) =>
                      setKitchenAvailability({ ...kitchenAvailability, [k.id]: checked })
                    }
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* User App Mobile Preview Modal */}
      <Modal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title="Live User App Preview"
        maxWidth="400px"
      >
        <div
          style={{
            border: '2px solid var(--pink-300)',
            borderRadius: '24px',
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          }}
        >
          <div style={{ height: '200px', backgroundColor: 'var(--surface-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {imageUrl ? (
              <img src={imageUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <ImageIcon size={32} color="var(--text-muted)" />
            )}
          </div>
          <div style={{ padding: '16px' }}>
            <span style={{ fontSize: '11px', color: 'var(--pink-700)', fontWeight: 700, textTransform: 'uppercase' }}>
              {categories.find((c) => c.id === categoryId)?.name || 'Category'}
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 700, margin: '4px 0 8px' }}>
              {name || 'Delicious Macro Dish'}
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-body)', lineHeight: '1.4' }}>
              {description || 'Specially crafted with precision macros for peak athletic performance.'}
            </p>

            <div style={{ display: 'flex', gap: '8px', margin: '14px 0', fontSize: '12px', backgroundColor: 'var(--pink-50)', padding: '8px', borderRadius: '8px' }}>
              <span><strong>{calories}</strong> kcal</span> •
              <span><strong>{protein}g</strong> Protein</span> •
              <span><strong>{carbs}g</strong> Carbs</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
              <span style={{ fontSize: '20px', fontWeight: 800, color: 'var(--pink-700)' }}>
                ₹{basePriceRupees}
              </span>
              <button
                type="button"
                style={{
                  backgroundColor: 'var(--pink-500)',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '8px 18px',
                  borderRadius: '999px',
                  fontWeight: 600,
                  fontSize: '13px',
                }}
              >
                + ADD
              </button>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isQuickCatOpen}
        onClose={() => setIsQuickCatOpen(false)}
        title="Quick Create Category"
        maxWidth="420px"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (quickCatName.trim().length < 2) {
              addToast({ type: 'danger', title: 'Invalid name', message: 'Category name must be at least 2 characters.' });
              return;
            }
            quickCategoryMutation.mutate(quickCatName.trim());
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          <Input
            label="Category Name"
            placeholder="e.g. High-Protein Bowls"
            value={quickCatName}
            onChange={(e) => setQuickCatName(e.target.value)}
            required
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button type="button" variant="ghost" onClick={() => setIsQuickCatOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={quickCategoryMutation.isPending}>
              Create Category
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

