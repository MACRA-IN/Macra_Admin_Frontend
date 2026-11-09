import React, { useState } from 'react';
import styles from './AdminLayout.module.css';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { SampleDataBanner } from '../common/SampleDataBanner';
import { DevRoleSwitcher } from './DevRoleSwitcher';

export function AdminLayout({ children, pageTitle }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className={styles.container}>
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className={styles.contentWrapper}>
        <SampleDataBanner />
        <Topbar
          pageTitle={pageTitle}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
        <main className={styles.mainContent}>
          {children}
        </main>
      </div>

      <DevRoleSwitcher />
    </div>
  );
}

