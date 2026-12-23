import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditService } from '../../../src/services';
import { formatDate } from '../../../src/utils/dates';
import { exportToCsv } from '../../../src/utils/csv';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { FileText, Download, Search, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';

export default function AuditLogsPage() {
  const [actionFilter, setActionFilter] = useState('ALL');
  const [entityFilter, setEntityFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['auditLogs', actionFilter, entityFilter, search],
    queryFn: () =>
      auditService.getAuditLogs({
        action: actionFilter,
        entityType: entityFilter,
        search,
      }),
  });

  const logs = data?.data || [];

  const handleExport = () => {
    exportToCsv('macra-audit-trail', logs, [
      { key: 'id', label: 'Log ID' },
      { key: 'timestamp', label: 'Timestamp (UTC)' },
      { key: 'actorName', label: 'Actor Name' },
      { key: 'staffId', label: 'Staff ID' },
      { key: 'actorId', label: 'Actor ID' },
      { key: 'role', label: 'Role' },
      { key: 'action', label: 'Action' },
      { key: 'entityType', label: 'Entity' },
      { key: 'entityId', label: 'Entity ID' },
      { key: 'reason', label: 'Reason' },
    ]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--text-strong, #111827)', letterSpacing: '-0.01em' }}>
              Audit logs
            </h1>
            <span style={{ fontSize: '11px', backgroundColor: 'var(--surface-alt, #F3F4F6)', color: 'var(--text-muted, #6B7280)', border: '1px solid var(--border, #E5E7EB)', padding: '2px 8px', borderRadius: '4px', fontWeight: 500 }}>
              Immutable trail
            </span>
          </div>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted, #6B7280)' }}>
            Chronological, immutable record of all state mutations, order cancellations, and price alterations
          </p>
        </div>

        <Button variant="outline" leftIcon={<Download size={15} />} onClick={handleExport}>
          Export CSV
        </Button>
      </div>

      {/* Filter Bar */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          backgroundColor: 'var(--surface, #FFFFFF)',
          padding: '14px 16px',
          borderRadius: 'var(--radius-md, 12px)',
          border: '1px solid var(--border, #E5E7EB)',
          boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ width: '100%', maxWidth: '320px' }}>
          <Input
            placeholder="Search actor, entity ID, or reason..."
            leftIcon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ width: '200px' }}>
          <Select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
            <option value="ALL">All Actions</option>
            <option value="CANCEL_ORDER">Cancel order</option>
            <option value="REASSIGN_RAIDER">Reassign raider</option>
            <option value="PUBLISH_DISH">Publish dish</option>
            <option value="UPDATE_EXPANSION_STATUS">Update expansion</option>
          </Select>
        </div>
      </div>

      {/* Main Audit Table */}
      <div style={{ backgroundColor: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E5E7EB)', borderRadius: 'var(--radius-md, 12px)', overflowX: 'auto', boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border, #E5E7EB)', textAlign: 'left', color: 'var(--text-muted, #6B7280)', fontSize: '12px', backgroundColor: 'var(--surface-alt, #F9FAFB)' }}>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Timestamp</th>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Actor</th>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Role</th>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Action</th>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Entity</th>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Reason</th>
              <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 500 }}>Diff</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => {
              const isExpanded = expandedId === log.id;
              return (
                <React.Fragment key={log.id}>
                  <tr
                    style={{ borderBottom: '1px solid var(--border, #E5E7EB)', cursor: 'pointer', backgroundColor: isExpanded ? 'var(--surface-alt, #F9FAFB)' : 'transparent' }}
                    onClick={() => setExpandedId(isExpanded ? null : log.id)}
                  >
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)', fontVariantNumeric: 'tabular-nums' }}>
                      {formatDate(log.timestamp, 'full')}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>
                      <div>{log.actorName}</div>
                      {(log.staffId || log.actorId) && (
                        <div style={{ fontSize: '11px', fontWeight: 400, color: 'var(--text-muted, #6B7280)', marginTop: '2px' }}>
                          {log.staffId ? `Staff #${log.staffId}` : `ID #${log.actorId}`}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: 500, color: 'var(--text-body, #374151)' }}>
                        {log.role}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 500 }}>{log.action}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)', fontVariantNumeric: 'tabular-nums' }}>
                      {log.entityType} #{log.entityId}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)', maxWidth: '240px' }}>
                      {log.reason || '-'}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <Button size="sm" variant="ghost">
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </Button>
                    </td>
                  </tr>

                  {/* Expandable JSON Diff Row */}
                  {isExpanded && (
                    <tr style={{ backgroundColor: 'var(--surface-alt, #F9FAFB)', borderBottom: '1px solid var(--border, #E5E7EB)' }}>
                      <td colSpan={7} style={{ padding: '16px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div style={{ backgroundColor: '#FFFFFF', padding: '12px', borderRadius: '6px', border: '1px solid var(--border, #E5E7EB)' }}>
                            <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--danger, #DC2626)', marginBottom: '6px' }}>
                              Before state
                            </div>
                            <pre style={{ fontSize: '11px', overflowX: 'auto', fontFamily: 'monospace' }}>
                              {JSON.stringify(log.beforeState, null, 2) || '(null / creation)'}
                            </pre>
                          </div>

                          <div style={{ backgroundColor: '#FFFFFF', padding: '12px', borderRadius: '6px', border: '1px solid var(--border, #E5E7EB)' }}>
                            <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--success, #059669)', marginBottom: '6px' }}>
                              After state
                            </div>
                            <pre style={{ fontSize: '11px', overflowX: 'auto', fontFamily: 'monospace' }}>
                              {JSON.stringify(log.afterState, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

