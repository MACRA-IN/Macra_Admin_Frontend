import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { invoiceConfigService } from '../../services';
import { Button } from '../common/Button';
import { Skeleton } from '../common/Skeleton';
import { ErrorState } from '../common/ErrorState';
import { Input } from '../forms/Input';
import { Textarea } from '../forms/Textarea';
import { FormSection } from '../forms/FormSection';
import { useToast } from '../common/Toast';
import { INVOICE_FIELD_GROUPS, invoiceConfigToForm, validateInvoiceConfig, warningTone } from '../../config/invoiceSettings';

/**
 * Settings > Invoice. Seller details printed on customer bills.
 * Backend: GET/PUT /api/v1/admin/invoice-config behind adminOnly (authenticateKitchen +
 * authorizeKitchenRoles SUPER_ADMIN / ORGANIZATION_ADMIN); this screen is UX only.
 * Bills already issued never change; new details apply to bills issued after saving.
 */
export function InvoiceSettingsPanel() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['invoiceConfig'],
    queryFn: () => invoiceConfigService.getInvoiceConfig(),
  });

  useEffect(() => {
    if (data?.data) setForm(invoiceConfigToForm(data.data.business));
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (payload) => invoiceConfigService.updateInvoiceConfig(payload),
    onError: (err) => {
      const fieldErrors = {};
      for (const d of err?.details || []) if (d?.field) fieldErrors[d.field] = d.message;
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      addToast({ type: 'error', title: 'Not saved', message: err?.message || 'Invoice details could not be saved.' });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(['invoiceConfig'], res);
      addToast({ type: 'success', title: 'Invoice details saved', message: 'Bills issued from now on use these details.' });
    },
  });

  if (isError) {
    if (error?.status === 403 || error?.code === 'FORBIDDEN') {
      return <ErrorState title="Not allowed" message="Only organisation admins can change invoice details." />;
    }
    return <ErrorState title="Invoice details could not be loaded" message={error?.message} onRetry={() => refetch()} />;
  }
  if (isLoading || !form) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }} aria-busy="true">
        <Skeleton height="48px" />
        <Skeleton height="220px" />
        <Skeleton height="220px" />
      </div>
    );
  }

  const warnings = data?.data?.warnings || [];
  const set = (key) => (e) => {
    const value = e?.target ? e.target.value : e;
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const save = () => {
    const { errors: found, payload } = validateInvoiceConfig(form);
    setErrors(found);
    if (Object.keys(found).length) {
      addToast({ type: 'error', title: 'Not saved', message: 'Fix the highlighted fields.' });
      return;
    }
    saveMutation.mutate(payload);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {warnings.length > 0 && (
        <section aria-label="Invoice warnings" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {warnings.map((w) => {
            const tone = warningTone(w.level);
            return (
              <div
                key={w.code}
                role={w.level === 'error' ? 'alert' : 'status'}
                style={{ padding: '10px 14px', borderRadius: '8px', background: tone.bg, border: `1px solid ${tone.border}`, color: tone.color, fontSize: '13px' }}
              >
                {w.message}
              </div>
            );
          })}
        </section>
      )}

      {INVOICE_FIELD_GROUPS.map((group) => (
        <FormSection key={group.title} title={group.title} description={group.description}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {group.fields.map((field) => {
              const label = field.recommended ? `${field.label} (recommended)` : field.label;
              const common = {
                label,
                value: form[field.key],
                onChange: set(field.key),
                maxLength: field.maxLength,
                error: errors[field.key],
                helperText: field.helperText,
              };
              return field.multiline ? (
                <div key={field.key} style={{ gridColumn: '1 / -1' }}>
                  <Textarea {...common} rows={3} />
                </div>
              ) : (
                <Input key={field.key} {...common} autoCapitalize={field.code ? 'characters' : undefined} spellCheck={field.code ? false : undefined} />
              );
            })}
          </div>
        </FormSection>
      ))}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="primary" leftIcon={<Save size={15} />} onClick={save} isLoading={saveMutation.isPending}>
          Save invoice details
        </Button>
      </div>
    </div>
  );
}
