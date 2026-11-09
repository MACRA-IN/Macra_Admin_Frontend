import React, { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Textarea } from '../forms/Textarea';
import { AlertTriangle } from 'lucide-react';

/**
 * Confirm Dialog with optional/mandatory Reason requirement
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Function} props.onClose
 * @param {Function} props.onConfirm - receives (reason)
 * @param {string} props.title
 * @param {string} props.description
 * @param {string} [props.confirmLabel='Confirm']
 * @param {'danger' | 'primary'} [props.confirmVariant='danger']
 * @param {boolean} [props.requireReason=false]
 * @param {string} [props.reasonPlaceholder='Please provide a reason for this administrative action...']
 * @param {boolean} [props.isLoading=false]
 */
export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
  requireReason = false,
  reasonPlaceholder = 'Please provide a reason for this administrative action...',
  isLoading = false,
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) {
      setError('A mandatory reason is required to perform this action.');
      return;
    }
    setError('');
    onConfirm(reason.trim());
  };

  const handleClose = () => {
    setReason('');
    setError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant={confirmVariant}
            onClick={handleConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <div
            style={{
              padding: '8px',
              borderRadius: '8px',
              backgroundColor: confirmVariant === 'danger' ? 'var(--danger-bg)' : 'var(--pink-50)',
              color: confirmVariant === 'danger' ? 'var(--danger)' : 'var(--pink-700)',
            }}
          >
            <AlertTriangle size={24} />
          </div>
          <p style={{ color: 'var(--text-body)', fontSize: '14px', lineHeight: '1.5' }}>
            {description}
          </p>
        </div>

        {requireReason && (
          <div style={{ marginTop: '8px' }}>
            <Textarea
              label="Mandatory Administrative Reason"
              required
              rows={3}
              placeholder={reasonPlaceholder}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError('');
              }}
              error={error}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}

