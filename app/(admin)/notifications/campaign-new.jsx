import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { campaignsService } from '../../../src/services';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Textarea } from '../../../src/components/forms/Textarea';
import { Select } from '../../../src/components/forms/Select';
import { useToast } from '../../../src/components/common/Toast';
import { useNotifications } from '../../../src/context/NotificationContext';
import { ArrowLeft, Send, Smartphone, Bell, Radio } from 'lucide-react';

export default function CreateCampaignPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const { sendTestNotification, permission, requestPermission } = useNotifications();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [segment, setSegment] = useState('ALL');
  const [scheduleTime, setScheduleTime] = useState('IMMEDIATE');

  const queryClient = useQueryClient();
  const [channel, setChannel] = useState('PUSH_NOTIFICATION');
  const [couponCode, setCouponCode] = useState('');
  const [customTime, setCustomTime] = useState('');
  const [endsOn, setEndsOn] = useState('');

  // Next occurrence of an IST wall-clock time (hh:mm), as an ISO instant.
  const nextIst = (hh, mm) => {
    const now = new Date();
    const istNow = new Date(now.getTime() + 330 * 60_000);
    const target = new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate(), hh, mm) - 330 * 60_000);
    if (target <= now) target.setUTCDate(target.getUTCDate() + 1);
    return target.toISOString();
  };

  const scheduledAtFor = () => {
    if (scheduleTime === 'LUNCH_PEAK') return nextIst(12, 0);
    if (scheduleTime === 'DINNER_PEAK') return nextIst(19, 30);
    if (scheduleTime === 'CUSTOM' && customTime) return new Date(customTime).toISOString();
    return null; // now
  };

  const createMutation = useMutation({
    mutationFn: (campaign) => campaignsService.createCampaign(campaign),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['campaignsList'] });
      const created = res?.data || {};
      const sentNow = created.status === 'COMPLETED';
      addToast({
        type: created.status === 'FAILED' ? 'error' : 'success',
        title: created.status === 'FAILED' ? 'Campaign failed' : sentNow ? 'Campaign sent' : 'Campaign saved',
        message:
          created.status === 'FAILED'
            ? created.lastError || 'The push could not be sent.'
            : sentNow
              ? `Sent to ${created.sentCount} customers (${created.deliveredCount} reached a device).`
              : created.status === 'ACTIVE'
                ? 'The popup is now showing in the customer app.'
                : 'It will go out at the scheduled time.',
      });
      router.replace('/notifications');
    },
    onError: (err) => addToast({ type: 'error', title: 'Not saved', message: err?.message || 'The campaign could not be created.' }),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    createMutation.mutate({
      title: title.trim(),
      message: message.trim(),
      channel,
      targetAudience: 'ALL',
      couponCode: couponCode.trim() ? couponCode.trim().toUpperCase() : null,
      scheduledAt: scheduledAtFor(),
      endsAt: channel === 'IN_APP_POPUP' && endsOn ? `${endsOn}T23:59:59+05:30` : null,
    });
  };

  const handleTestPreview = () => {
    const testTitle = title.trim() || 'Macra Cloud Kitchen Special';
    const testBody = message.trim() || 'Your healthy meal box is prepared and on the way!';
    sendTestNotification(testTitle, testBody);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeft size={16} />
        </Button>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
          Create Marketing Push Campaign
        </h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
        {/* Form Left */}
        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: 'var(--surface)',
            padding: '24px',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <Input
            label="Campaign Header / Title"
            required
            placeholder="e.g. Free Avocado Dressing on your lunch order!"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <Textarea
            label="Push Notification Body Text"
            required
            rows={3}
            placeholder="Craft a short, enticing message (under 120 chars recommended)..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <Select label="Channel" value={channel} onChange={(e) => setChannel(e.target.value)}>
            <option value="PUSH_NOTIFICATION">Push notification (to every customer's phone)</option>
            <option value="IN_APP_POPUP">In-app popup (shown when customers open the app)</option>
          </Select>

          <Select label="Audience" value={segment} onChange={(e) => setSegment(e.target.value)}>
            <option value="ALL">All customers (who allow promotional notifications)</option>
          </Select>

          <Input
            label="Coupon code to promote (optional, counts conversions)"
            placeholder="e.g. WELCOME50"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
          />

          <Select label="When" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)}>
            <option value="IMMEDIATE">Now</option>
            <option value="LUNCH_PEAK">Next lunch peak (12:00 PM IST)</option>
            <option value="DINNER_PEAK">Next dinner peak (07:30 PM IST)</option>
            <option value="CUSTOM">Pick a date and time</option>
          </Select>
          {scheduleTime === 'CUSTOM' ? (
            <Input label="Send at" type="datetime-local" required value={customTime} onChange={(e) => setCustomTime(e.target.value)} />
          ) : null}
          {channel === 'IN_APP_POPUP' ? (
            <Input label="Stop showing after (optional)" type="date" value={endsOn} onChange={(e) => setEndsOn(e.target.value)} />
          ) : null}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
            <Button variant="outline" type="button" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" leftIcon={<Send size={16} />} isLoading={createMutation.isPending}>
              {scheduleTime === 'IMMEDIATE' ? (channel === 'IN_APP_POPUP' ? 'Publish popup' : 'Send now') : 'Schedule'}
            </Button>
          </div>
        </form>

        {/* Live Smartphone Push Notification Mockup */}
        <div
          style={{
            backgroundColor: 'var(--surface)',
            padding: '24px',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <h2 style={{ fontSize: '15px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Smartphone size={16} /> Live Lock Screen Push Preview
          </h2>

          <div
            style={{
              width: '280px',
              height: '420px',
              backgroundColor: '#1E293B',
              borderRadius: '36px',
              border: '6px solid #0F172A',
              padding: '16px',
              boxShadow: '0 12px 36px rgba(0,0,0,0.2)',
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              color: '#FFFFFF',
            }}
          >
            {/* Lock screen clock */}
            <div style={{ textAlign: 'center', marginTop: '24px', marginBottom: '28px' }}>
              <div style={{ fontSize: '32px', fontWeight: 300, fontFamily: 'sans-serif' }}>12:15</div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>Sunday, November 9</div>
            </div>

            {/* Notification Bubble */}
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                color: '#1F1A1D',
                borderRadius: '16px',
                padding: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <div style={{ width: '16px', height: '16px', backgroundColor: 'var(--pink-500)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', fontSize: '9px', fontWeight: 800 }}>
                  M
                </div>
                <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--pink-700)' }}>MACRA</span>
                <span style={{ fontSize: '10px', color: '#64748B', marginLeft: 'auto' }}>now</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '12px', lineHeight: '1.2' }}>
                {title || 'Your Notification Title'}
              </div>
              <div style={{ fontSize: '11px', color: '#334155', marginTop: '3px', lineHeight: '1.3' }}>
                {message || 'Your push notification copy will preview here dynamically as you author it.'}
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<Radio size={14} />}
            onClick={handleTestPreview}
          >
            Send test push to this device
          </Button>
        </div>
      </div>
    </div>
  );
}

