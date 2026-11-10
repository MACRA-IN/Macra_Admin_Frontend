import React, { useRef } from 'react';
import styles from './ImageUploader.module.css';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';

/**
 * Image Uploader with Instant Local Preview and Removal
 * @param {Object} props
 * @param {string} [props.label]
 * @param {string} [props.value] - Existing image URL or data URI
 * @param {Function} props.onChange - Receives base64 data URI or image URL
 * @param {Function} [props.onRemove]
 * @param {string} [props.hint='PNG, JPG up to 5MB']
 */
export function ImageUploader({
  label,
  value,
  onChange,
  onRemove,
  hint = 'PNG, JPG up to 5MB',
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (onChange) onChange(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={styles.uploader}>
      {label && <label className={styles.label}>{label}</label>}

      {value ? (
        <div className={styles.previewContainer}>
          <img src={value} alt="Preview" className={styles.previewImage} />
          <button
            type="button"
            className={styles.removeButton}
            onClick={() => {
              if (onRemove) onRemove();
              else if (onChange) onChange('');
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
            aria-label="Remove image"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <div
          className={styles.dropzone}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
        >
          <UploadCloud size={28} className={styles.icon} />
          <div>
            <span style={{ fontWeight: 600, color: 'var(--pink-700, #BA0F5E)', fontSize: '13px' }}>
              Click to upload
            </span>{' '}
            <span style={{ fontSize: '13px', color: 'var(--text-muted, #6E636A)' }}>or drag dish photo</span>
          </div>
          <span className={styles.hint}>{hint}</span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </div>
  );
}

