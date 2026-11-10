import React from 'react';
import styles from './FormSection.module.css';

/**
 * Visual Form Section grouping related input fields
 * @param {Object} props
 * @param {string} props.title
 * @param {string} [props.description]
 * @param {React.ReactNode} props.children
 * @param {string} [props.id]
 */
export function FormSection({ title, description, children, id }) {
  return (
    <section className={styles.section} id={id}>
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      <div className={styles.content}>{children}</div>
    </section>
  );
}

