import React, { useRef, useState } from 'react';
import styles from './AdminLayout.module.css';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useTableCardLabels } from '../../hooks/useTableCardLabels';
import { useVisualViewportVars } from '../../hooks/useVisualViewportVars';

export function AdminLayout({ children, pageTitle }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const contentRef = useRef(null);

  // Phones: tables become labelled cards; overlays follow the keyboard-aware visible viewport.
  useTableCardLabels(contentRef);
  useVisualViewportVars();

  return (
    <div className={styles.container}>
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div ref={contentRef} className={styles.contentWrapper}>
        <Topbar
          pageTitle={pageTitle}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          onRefresh={() => setRefreshKey((k) => k + 1)}
        />
        <main key={refreshKey} className={styles.mainContent}>
          {children}
        </main>
      </div>
    </div>
  );
}
