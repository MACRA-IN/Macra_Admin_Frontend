import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '../../../src/components/common/Toast';
import { useAuth } from '../../../src/auth/AuthContext';
import { useNotifications } from '../../../src/context/NotificationContext';
import { campaignsService } from '../../../src/services';
import { Button } from '../../../src/components/common/Button';
import { Modal } from '../../../src/components/common/Modal';
import { Input } from '../../../src/components/forms/Input';
import { Textarea } from '../../../src/components/forms/Textarea';
import { Select } from '../../../src/components/forms/Select';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { PageHeader } from '../../../src/components/common/PageHeader';
import { FilterBar } from '../../../src/components/common/FilterBar';
import { Bell, Plus, Send, Radio, Copy, RotateCw, Pencil, Trash2 } from 'lucide-react';

export default function NotificationsIndexPage() {
  const router = useRouter();
  const { activeCityId } = useAuth();
  const {
    permission,
    fcmToken,
    requestPermission,
    sendTestNotification,
    isRequesting,
  } = useNotifications();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [copiedToken, setCopiedToken] = useState(false);
  const [editingCamp, setEditingCamp] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', message: '', couponCode: '', channel: 'PUSH_NOTIFICATION' });
  const [deletingCamp, setDeletingCamp] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['campaignsList', activeCityId, statusFilter, search],
    queryFn: () => campaignsService.getCampaigns({ cityId: activeCityId, status: statusFilter, search }),
    refetchInterval: 10000,
    refetchOnWindowFocus: true,
  });

  const campaigns = data?.data || [];
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => campaignsService.updateCampaignStatus(id, status, `Campaign set to ${status.toLowerCase()} from the admin console`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaignsList'] }),
    onError: (err) => addToast({ type: 'error', title: 'Not updated', message: err?.message || 'Could not change the campaign.' }),
  });
  const repushMutation = useMutation({
    mutationFn: ({ id }) => campaignsService.repushCampaign(id, 'Repushed from admin console'),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['campaignsList'] });
      const sent = res?.data || {};
      addToast({
        type: 'success',
        title: 'Campaign repushed',
        message: sent.channel === 'IN_APP_POPUP'
          ? 'In-app popup re-activated for customers.'
          : `Resent to ${sent.sentCount ?? 0} customers (${sent.deliveredCount ?? 0} device push · live mobile alerts emitted).`,
      });
    },
    onError: (err) => addToast({ type: 'error', title: 'Repush failed', message: err?.message || 'Could not repush campaign.' }),
  });
  const editMutation = useMutation({
    mutationFn: ({ id, data: patch }) => campaignsService.updateCampaign(id, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaignsList'] });
      setEditingCamp(null);
      addToast({ type: 'success', title: 'Campaign updated', message: 'Changes saved to database.' });
    },
    onError: (err) => addToast({ type: 'error', title: 'Update failed', message: err?.message || 'Could not update campaign.' }),
  });
  const deleteMutation = useMutation({
    mutationFn: ({ id }) => campaignsService.deleteCampaign(id, 'Deleted from admin console'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaignsList'] });
      setDeletingCamp(null);
      addToast({ type: 'success', title: 'Campaign deleted', message: 'Removed from database.' });
    },
    onError: (err) => addToast({ type: 'error', title: 'Delete failed', message: err?.message || 'Could not delete campaign.' }),
  });

  const openEditModal = (camp) => {
    setEditingCamp(camp);
    setEditForm({
      title: camp.title || '',
      message: camp.message || '',
      couponCode: camp.couponCode || '',
      channel: camp.channel || 'PUSH_NOTIFICATION',
    });
  };
  // Next allowed action per status (mirrors the server's campaign state machine).
  const nextAction = (camp) => {
    if (camp.status === 'SCHEDULED') return { label: 'Pause', status: 'PAUSED' };
    if (camp.status === 'ACTIVE') return { label: 'Stop', status: 'COMPLETED' };
    if (camp.status === 'PAUSED') return { label: 'Resume', status: camp.channel === 'IN_APP_POPUP' ? 'ACTIVE' : 'SCHEDULED' };
    if (camp.status === 'FAILED') return { label: 'Retry', status: 'SCHEDULED' };
    return null;
  };
  const STATUS_VARIANT = { ACTIVE: 'success', COMPLETED: 'success', SCHEDULED: 'info', SENDING: 'info', PAUSED: 'warning', FAILED: 'danger', CANCELLED: 'muted' };

  const handleCopyToken = () => {
    if (!fcmToken) return;
    navigator.clipboard?.writeText(fcmToken);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="Notifications & campaigns"
        subtitle="Manage Firebase Cloud Messaging (FCM) push notification services, live device telemetry, and marketing campaigns"
        actions={
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button
              variant="outline"
              leftIcon={<Send size={16} strokeWidth={2.1} />}
              onClick={() => sendTestNotification('Live Admin Push', 'Instant operational push test from Macra Admin.')}
            >
              Test push alert
            </Button>
            <Button
              variant="primary"
              leftIcon={<Plus size={16} strokeWidth={2.2} />}
              onClick={() => router.push('/notifications/campaign-new')}
            >
              Create campaign
            </Button>
          </div>
        }
      />

      {/* Firebase Service Status Card */}
      <div
        style={{
          backgroundColor: 'var(--surface, #FFFFFF)',
          border: '1px solid var(--border, #E5E7EB)',
          borderRadius: 'var(--radius-md, 12px)',
          padding: '20px',
          boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                backgroundColor: 'var(--pink-50, #FFF1F7)',
                border: '1px solid var(--pink-200, #FED7E2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--pink-600, #E01E5A)',
              }}
            >
              <Radio size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>
                  Firebase Cloud Messaging (FCM)
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: '12px',
                    backgroundColor: permission === 'granted' ? '#ECFDF5' : '#FEF3C7',
                    color: permission === 'granted' ? '#065F46' : '#92400E',
                    border: `1px solid ${permission === 'granted' ? '#A7F3D0' : '#FDE68A'}`,
                  }}
                >
                  {permission === 'granted' ? 'Connected & Active' : 'Permission Required'}
                </span>
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--text-muted, #6B7280)' }}>
                Firebase Project: <strong style={{ color: 'var(--text-strong, #111827)' }}>macra-9e48d</strong> &bull; Service Worker: <code style={{ backgroundColor: 'var(--surface-alt, #F9FAFB)', padding: '2px 4px', borderRadius: '4px' }}>public/firebase-messaging-sw.js</code>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {permission !== 'granted' ? (
              <Button
                variant="primary"
                size="sm"
                onClick={requestPermission}
                disabled={isRequesting}
              >
                {isRequesting ? 'Requesting...' : 'Enable browser notifications'}
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Send size={16} strokeWidth={2.1} />}
                onClick={() => sendTestNotification('Kitchen Delay Alert', 'Chef Order MAC-00892 exceeded prep threshold.', { target: 'KITCHEN' })}
              >
                Send kitchen alert
              </Button>
            )}
          </div>
        </div>

        {/* Diagnostic Meta Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '12px',
            backgroundColor: 'var(--surface-alt, #F9FAFB)',
            padding: '12px 16px',
            borderRadius: '8px',
            border: '1px solid var(--border, #E5E7EB)',
            fontSize: '12.5px',
          }}
        >
          <div>
            <div style={{ color: 'var(--text-muted, #6B7280)', marginBottom: '2px' }}>Browser Permission</div>
            <div style={{ fontWeight: 600, color: permission === 'granted' ? '#059669' : '#D97706', textTransform: 'capitalize' }}>
              {permission}
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted, #6B7280)', marginBottom: '2px' }}>Messaging Sender ID</div>
            <div style={{ fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>
              8080797498
            </div>
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <div style={{ color: 'var(--text-muted, #6B7280)', marginBottom: '2px' }}>Active Device Registration Token</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <code
                style={{
                  fontSize: '11px',
                  color: 'var(--text-strong, #111827)',
                  backgroundColor: '#FFFFFF',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  border: '1px solid var(--border, #E5E7EB)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '380px',
                }}
              >
                {fcmToken ||
                  (permission === 'granted'
                    ? 'Browser VAPID key not configured locally (customer push & in-app delivery handled by backend)'
                    : 'No token registered yet (click Enable browser notifications)')}
              </code>
              {fcmToken && (
                <button
                  type="button"
                  onClick={handleCopyToken}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '4px',
                    color: copiedToken ? '#059669' : 'var(--text-muted, #6B7280)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '11px',
                  }}
                  title="Copy token to clipboard"
                >
                  <Copy size={13} />
                  <span>{copiedToken ? 'Copied!' : 'Copy'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search campaigns by title or message..."
        totalCount={campaigns.length}
        filters={
          <div style={{ display: 'flex', gap: '6px' }}>
            {['ALL', 'ACTIVE', 'SCHEDULED', 'COMPLETED', 'FAILED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm, 6px)',
                  border: '1px solid',
                  borderColor: statusFilter === st ? 'var(--pink-500, #FF2B85)' : 'var(--border, #E5E7EB)',
                  backgroundColor: statusFilter === st ? 'var(--pink-50, #FFF1F7)' : 'transparent',
                  color: statusFilter === st ? 'var(--pink-700, #BA0F5E)' : 'var(--text-body, #374151)',
                  fontWeight: statusFilter === st ? 600 : 500,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  transition: 'all 0.12s ease',
                }}
              >
                {st === 'ALL' ? 'All campaigns' : st.charAt(0) + st.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        }
      />

      <div style={{ backgroundColor: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E5E7EB)', borderRadius: 'var(--radius-md, 12px)', padding: '16px', boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border, #E5E7EB)', textAlign: 'left', color: 'var(--text-muted, #6B7280)', fontSize: '12px', backgroundColor: 'var(--surface-alt, #F9FAFB)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Campaign</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Target audience</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>City</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Recipients</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Pushes</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Open &amp; Click rate</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Conversions</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 500 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={9} style={{ padding: '16px', textAlign: 'center' }}>Loading campaigns…</td></tr>
              ) : campaigns.length === 0 ? (
                <tr><td colSpan={9} style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)' }}>No campaigns yet.</td></tr>
              ) : null}
              {campaigns.map((camp) => {
                const openRate = Number.isFinite(Number(camp.openRate))
                  ? Number(camp.openRate).toFixed(1)
                  : camp.sentCount > 0
                  ? ((camp.openedCount / camp.sentCount) * 100).toFixed(1)
                  : '0.0';
                const clickDenominator = camp.channel === 'IN_APP_POPUP' ? camp.openedCount : camp.sentCount;
                const clickRate = Number.isFinite(Number(camp.clickRate))
                  ? Number(camp.clickRate).toFixed(1)
                  : clickDenominator > 0
                  ? ((camp.clickedCount / clickDenominator) * 100).toFixed(1)
                  : '0.0';
                const pushCount = Number.isFinite(Number(camp.pushCount))
                  ? Number(camp.pushCount)
                  : camp.sentAt || ['COMPLETED', 'ACTIVE'].includes(camp.status)
                  ? 1
                  : 0;
                const repushCount = Number(camp.repushCount || 0);
                const action = nextAction(camp);

                return (
                  <tr key={camp.id} style={{ borderBottom: '1px solid var(--border, #E5E7EB)' }}>
                    <td style={{ padding: '12px 16px', maxWidth: 260 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-strong, #111827)' }}>{camp.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted, #6B7280)', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {camp.message}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)' }}>
                      {camp.targetAudience === 'ALL' ? 'All customers' : camp.targetAudience}
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{camp.channel === 'IN_APP_POPUP' ? 'In-app popup' : 'Push notification'}</div>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)' }}>
                      {camp.cityName}
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(camp.scheduledAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</div>
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                      {camp.channel === 'IN_APP_POPUP' ? '—' : camp.sentCount.toLocaleString('en-IN')}
                      {camp.channel !== 'IN_APP_POPUP' && camp.sentCount > 0 ? (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>
                          {camp.deliveredCount > 0
                            ? `${camp.deliveredCount} pushed to a device`
                            : '0 device tokens registered · delivered in-app'}
                        </div>
                      ) : null}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                      <div>
                        {pushCount} {pushCount === 1 ? 'time' : 'times'}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>
                        {repushCount > 0
                          ? `1 initial + ${repushCount} repush${repushCount === 1 ? '' : 'es'}`
                          : camp.sentAt
                          ? 'Initial push'
                          : 'Not pushed yet'}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                      {camp.channel === 'IN_APP_POPUP'
                        ? `${camp.openedCount} views · ${clickRate}% CTR`
                        : `${openRate}% open · ${clickRate}% CTR`}
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>
                        {camp.openedCount} opened · {camp.clickedCount} {camp.clickedCount === 1 ? 'click' : 'clicks'}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                      {camp.couponCode ? `${camp.conversionsCount} orders` : '—'}
                      {camp.couponCode ? <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>with {camp.couponCode}</div> : null}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <StatusBadge variant={STATUS_VARIANT[camp.status] || 'info'}>
                        {camp.status}
                      </StatusBadge>
                      {camp.lastError ? <div style={{ fontSize: 11, color: 'var(--danger)', maxWidth: 200 }}>{camp.lastError}</div> : null}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'nowrap', justifyContent: 'flex-end' }}>
                        <Button
                          size="sm"
                          variant="primary"
                          leftIcon={<RotateCw size={17} strokeWidth={2.2} />}
                          isLoading={repushMutation.isPending && repushMutation.variables?.id === camp.id}
                          onClick={() => repushMutation.mutate({ id: camp.id })}
                          title="Repush notification to customers"
                        >
                          Repush
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<Pencil size={17} strokeWidth={2.2} />}
                          onClick={() => openEditModal(camp)}
                          title="Edit campaign"
                        >
                          Edit
                        </Button>
                        {action ? (
                          <Button
                            size="sm"
                            variant="outline"
                            isLoading={statusMutation.isPending && statusMutation.variables?.id === camp.id}
                            onClick={() => statusMutation.mutate({ id: camp.id, status: action.status })}
                          >
                            {action.label}
                          </Button>
                        ) : null}
                        {['SCHEDULED', 'PAUSED', 'FAILED'].includes(camp.status) ? (
                          <Button size="sm" variant="outline" onClick={() => statusMutation.mutate({ id: camp.id, status: 'CANCELLED' })}>
                            Cancel
                          </Button>
                        ) : null}
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<Trash2 size={17} strokeWidth={2.2} />}
                          onClick={() => setDeletingCamp(camp)}
                          title="Delete campaign"
                          style={{ color: '#DC2626', borderColor: '#FECACA', backgroundColor: '#FFFFFF' }}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Campaign Modal */}
      <Modal
        isOpen={Boolean(editingCamp)}
        onClose={() => setEditingCamp(null)}
        title="Edit Campaign"
        maxWidth="520px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button variant="outline" onClick={() => setEditingCamp(null)}>Cancel</Button>
            <Button
              variant="primary"
              isLoading={editMutation.isPending}
              onClick={() => {
                if (!editingCamp || !editForm.title.trim() || !editForm.message.trim()) return;
                editMutation.mutate({
                  id: editingCamp.id,
                  data: {
                    title: editForm.title.trim(),
                    message: editForm.message.trim(),
                    channel: editForm.channel,
                    couponCode: editForm.couponCode.trim() ? editForm.couponCode.trim().toUpperCase() : null,
                    reason: 'Edited campaign from admin console',
                  },
                });
              }}
            >
              Save Changes
            </Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Campaign Title"
            value={editForm.title}
            onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
          />
          <Textarea
            label="Message Body"
            rows={3}
            value={editForm.message}
            onChange={(e) => setEditForm((p) => ({ ...p, message: e.target.value }))}
          />
          <Select
            label="Channel"
            value={editForm.channel}
            onChange={(e) => setEditForm((p) => ({ ...p, channel: e.target.value }))}
          >
            <option value="PUSH_NOTIFICATION">Push notification</option>
            <option value="IN_APP_POPUP">In-app popup</option>
          </Select>
          <Input
            label="Coupon Code (optional)"
            value={editForm.couponCode}
            onChange={(e) => setEditForm((p) => ({ ...p, couponCode: e.target.value.toUpperCase() }))}
          />
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingCamp)}
        onClose={() => setDeletingCamp(null)}
        title="Delete Campaign"
        maxWidth="440px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button variant="outline" onClick={() => setDeletingCamp(null)}>Keep</Button>
            <Button
              variant="primary"
              style={{ backgroundColor: '#DC2626', borderColor: '#DC2626' }}
              isLoading={deleteMutation.isPending}
              onClick={() => deletingCamp && deleteMutation.mutate({ id: deletingCamp.id })}
            >
              Delete Campaign
            </Button>
          </div>
        }
      >
        <p style={{ margin: 0, color: 'var(--text-body, #374151)', fontSize: 14 }}>
          Permanently delete <strong>{deletingCamp?.title}</strong> and its event history from the database? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
