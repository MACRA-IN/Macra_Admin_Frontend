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
      { key: 'actorName', label: 'Actor' },
      { key: 'role', label: 'Role' },
      { key: 'action', label: 'Action' },
      { key: 'entityType', label: 'Entity' },
      { key: 'entityId', label: 'Entity ID' },
      { key: 'reason', label: 'Reason' },
    ]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
              Compliance & Security Audit Trail
            </h1>
            <span style={{ fontSize: '11px', backgroundColor: 'var(--success-bg)', color: 'var(--success)', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>
              APPEND-ONLY IMMUTABLE
            </span>
          </div>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Chronological, immutable record of all state mutations, order cancellations, and price alterations.
          </p>
        </div>

        <Button variant="outline" leftIcon={<Download size={16} />} onClick={handleExport}>
          Export Audit Trail (CSV)
        </Button>
      </div>

      {/* Filter Bar */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          backgroundColor: 'var(--surface)',
          padding: '16px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ width: '300px' }}>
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
            <option value="CANCEL_ORDER">CANCEL_ORDER</option>
            <option value="REASSIGN_RAIDER">REASSIGN_RAIDER</option>
            <option value="PUBLISH_DISH">PUBLISH_DISH</option>
            <option value="UPDATE_EXPANSION_STATUS">UPDATE_EXPANSION_STATUS</option>
          </Select>
        </div>
      </div>

      {/* Main Audit Table */}
      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>TIMESTAMP (IST)</th>
              <th style={{ padding: '12px 16px' }}>ACTOR</th>
              <th style={{ padding: '12px 16px' }}>ROLE</th>
              <th style={{ padding: '12px 16px' }}>ACTION</th>
              <th style={{ padding: '12px 16px' }}>ENTITY</th>
              <th style={{ padding: '12px 16px' }}>REASON</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>DIFF</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => {
              const isExpanded = expandedId === log.id;
              return (
                <React.Fragment key={log.id}>
                  <tr
                    style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', backgroundColor: isExpanded ? 'var(--pink-50)' : 'transparent' }}
                    onClick={() => setExpandedId(isExpanded ? null : log.id)}
                  >
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>
                      {formatDate(log.timestamp, 'full')}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{log.actorName}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--pink-700)' }}>
                        {log.role}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{log.action}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-body)' }}>
                      {log.entityType} #{log.entityId}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)', maxWidth: '240px' }}>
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
                    <tr style={{ backgroundColor: 'var(--surface-alt)', borderBottom: '1px solid var(--border)' }}>
                      <td colSpan={7} style={{ padding: '16px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div style={{ backgroundColor: '#FFFFFF', padding: '12px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--danger)', marginBottom: '6px' }}>
                              BEFORE STATE
                            </div>
                            <pre style={{ fontSize: '11px', overflowX: 'auto', fontFamily: 'monospace' }}>
                              {JSON.stringify(log.beforeState, null, 2) || '(null / creation)'}
                            </pre>
                          </div>

                          <div style={{ backgroundColor: '#FFFFFF', padding: '12px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--success)', marginBottom: '6px' }}>
                              AFTER STATE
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

