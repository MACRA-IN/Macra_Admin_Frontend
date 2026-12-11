import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supportService } from '../../../src/services';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { Textarea } from '../../../src/components/forms/Textarea';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { useToast } from '../../../src/components/common/Toast';
import {
  TICKET_STATUS_LABELS,
  TICKET_STATUS_VARIANTS,
} from '../../../src/config/ticketStatus';
import { ArrowLeft, Send, Lock, User, ShoppingBag, CheckCircle2 } from 'lucide-react';

export default function TicketDetailPage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [messageText, setMessageText] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['ticketDetail', id],
    queryFn: () => supportService.getTicketById(id),
    enabled: !!id,
  });

  const ticket = data?.data;

  const sendMessageMutation = useMutation({
    mutationFn: () =>
      supportService.addMessage(ticket.id, messageText, isInternal ? 'INTERNAL' : 'AGENT'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ticketDetail', id] });
      queryClient.invalidateQueries({ queryKey: ['supportTickets'] });
      setMessageText('');
      addToast({
        type: 'success',
        title: isInternal ? 'Internal Note Logged' : 'Reply Sent to Customer',
        message: 'Thread updated successfully.',
      });
    },
    onError: (err) => {
      addToast({
        type: 'error',
        title: 'Message Failed',
        message: err?.message || 'Could not send message.',
      });
    },
  });

  const statusMutation = useMutation({
    mutationFn: (status) => supportService.updateStatus(ticket.id, status),
    onSuccess: (_res, status) => {
      queryClient.invalidateQueries({ queryKey: ['ticketDetail', id] });
      queryClient.invalidateQueries({ queryKey: ['supportTickets'] });
      addToast({ type: 'success', title: 'Ticket Updated', message: `Status set to ${TICKET_STATUS_LABELS[status] || status}.` });
    },
    onError: (err) => {
      addToast({ type: 'error', title: 'Update Failed', message: err?.message || 'Could not update the ticket status.' });
    },
  });

  if (isLoading || !ticket) {
    return <div style={{ padding: '32px', textAlign: 'center' }}>Loading support ticket thread...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-strong)' }}>
                Ticket #{ticket.id}: {ticket.subject}
              </h1>
              <StatusBadge variant={TICKET_STATUS_VARIANTS[ticket.status]}>
                {TICKET_STATUS_LABELS[ticket.status]}
              </StatusBadge>
            </div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Linked to Order #{ticket.orderId} • Customer: {ticket.customerName} ({ticket.customerPhone})
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED' ? (
            <Button
              variant="outline"
              leftIcon={<CheckCircle2 size={14} />}
              isLoading={statusMutation.isPending}
              onClick={() => statusMutation.mutate('RESOLVED')}
            >
              Mark Resolved
            </Button>
          ) : ticket.status === 'RESOLVED' ? (
            <Button
              variant="outline"
              isLoading={statusMutation.isPending}
              onClick={() => statusMutation.mutate('CLOSED')}
            >
              Close Ticket
            </Button>
          ) : null}
          {ticket.orderId ? (
            <Button
              variant="outline"
              leftIcon={<ShoppingBag size={14} />}
              onClick={() => router.push(`/orders/${ticket.orderId}`)}
            >
              Inspect Order Details
            </Button>
          ) : null}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        {/* Conversation Thread */}
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '500px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>
            Dual-Channel Discussion Stream
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, overflowY: 'auto', marginBottom: '20px' }}>
            {ticket.messages?.map((msg) => {
              const isCust = msg.sender === 'CUSTOMER';
              const isInt = msg.sender === 'INTERNAL';

              return (
                <div
                  key={msg.id}
                  style={{
                    padding: '14px',
                    borderRadius: '8px',
                    backgroundColor: isInt ? '#FFFBEB' : isCust ? 'var(--surface-alt)' : 'var(--pink-50)',
                    border: '1px solid',
                    borderColor: isInt ? '#FDE68A' : isCust ? 'var(--border)' : 'var(--pink-200)',
                    maxWidth: '85%',
                    alignSelf: isCust ? 'flex-start' : 'flex-end',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: isInt ? '#92400E' : isCust ? 'var(--text-strong)' : 'var(--pink-700)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {isInt && <Lock size={12} />}
                      {isInt ? 'INTERNAL ADMINISTRATIVE NOTE' : isCust ? ticket.customerName : 'CUSTOMER SUPPORT AGENT'}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {formatDate(msg.timestamp, 'time')}
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-body)', lineHeight: '1.4' }}>
                    {msg.text}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Reply Box */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="replyType"
                  checked={!isInternal}
                  onChange={() => setIsInternal(false)}
                />
                <span style={{ fontWeight: 600 }}>Customer-Visible Reply</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer', color: '#92400E' }}>
                <input
                  type="radio"
                  name="replyType"
                  checked={isInternal}
                  onChange={() => setIsInternal(true)}
                />
                <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Lock size={12} /> Internal Team Note (Hidden from Customer)
                </span>
              </label>
            </div>

            <Textarea
              rows={3}
              placeholder={isInternal ? 'Type internal note for ops/kitchen staff...' : 'Type reply sent directly to customer app...'}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant={isInternal ? 'secondary' : 'primary'}
                leftIcon={<Send size={14} />}
                onClick={() => sendMessageMutation.mutate()}
                isLoading={sendMessageMutation.isPending}
                disabled={!messageText.trim()}
              >
                {isInternal ? 'Log Internal Note' : 'Send Reply'}
              </Button>
            </div>
          </div>
        </div>

        {/* Right Info: Ticket Metadata */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '12px' }}>Ticket Parameters</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>CATEGORY</div>
                <div style={{ fontWeight: 600 }}>{ticket.category}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>PRIORITY</div>
                <div style={{ fontWeight: 600, color: ticket.priority === 'HIGH' ? 'var(--danger)' : 'var(--text-strong)' }}>
                  {ticket.priority}
                </div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>ASSIGNED AGENT</div>
                <div style={{ fontWeight: 600 }}>{ticket.assignedTo || 'Unassigned'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

