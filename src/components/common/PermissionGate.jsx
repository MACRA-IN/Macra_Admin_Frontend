import React from 'react';
import { useAuth } from '../../auth/AuthContext';

/**
 * PermissionGate Component
 * NOTE: UI gating provides good UX. The backend middleware strictly enforces
 * authorization on every mutation or query.
 * 
 * @param {Object} props
 * @param {string} props.module - e.g. 'orders', 'catalog', 'finance'
 * @param {'view'|'create'|'edit'|'approve'|'publish'|'refund'|'export'|'delete'} props.action
 * @param {React.ReactNode} props.children
 * @param {React.ReactNode} [props.fallback=null]
 * @param {boolean} [props.disableInsteadOfHide=false]
 */
export function PermissionGate({
  module,
  action = 'view',
  children,
  fallback = null,
  disableInsteadOfHide = false,
}) {
  const { can } = useAuth();
  const hasPermission = can(module, action);

  if (hasPermission) {
    return <>{children}</>;
  }

  if (disableInsteadOfHide && React.isValidElement(children)) {
    return React.cloneElement(children, {
      disabled: true,
      title: 'Action prohibited for your current role',
    });
  }

  return <>{fallback}</>;
}

