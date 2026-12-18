import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersService, kitchensService, raidersService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Button } from '../../../src/components/common/Button';
import { Modal } from '../../../src/components/common/Modal';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { Select } from '../../../src/components/forms/Select';
import { Textarea } from '../../../src/components/forms/Textarea';
import { useToast } from '../../../src/components/common/Toast';
import { useAuth } from '../../../src/auth/AuthContext';
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_VARIANTS,
} from '../../../src/config/orderStatus';
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Clock,
  Store,
  Bike,
  CreditCard,
  Ban,
  RotateCcw,
  CheckCircle2,
  Star,
} from 'lucide-react';

export default function OrderDetailPage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [isKitchenModalOpen, setIsKitchenModalOpen] = useState(false);
  const [selectedKitchenId, setSelectedKitchenId] = useState('');
  const [kitchenReason, setKitchenReason] = useState('');

  const [isRaiderModalOpen, setIsRaiderModalOpen] = useState(false);
  const [selectedRaiderId, setSelectedRaiderId] = useState('');
  const [raiderReason, setRaiderReason] = useState('');

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  // Fetch Order Details
  const { data: orderData, isLoading: isOrderLoading } = useQuery({
    queryKey: ['orderDetail', id],
    queryFn: () => ordersService.getOrderById(id),
    enabled: !!id,
  });

  // Fetch Kitchens & Raiders for Reassignment
  const { data: kitchensData } = useQuery({
    queryKey: ['kitchensList'],
    queryFn: () => kitchensService.getKitchens(),
  });

  const { data: raidersData } = useQuery({
    queryKey: ['raidersList'],
    queryFn: () => raidersService.getRaiders(),
  });

  const order = orderData?.data;
  const kitchens = kitchensData?.data || [];
  const raiders = raidersData?.data || [];

  // Mutations
  const reassignKitchenMutation = useMutation({
    mutationFn: () =>
      ordersService.reassignKitchen(order.id, selectedKitchenId, kitchenReason, `${user?.firstName} ${user?.lastName}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['orderDetail', id]);
      addToast({ type: 'success', title: 'Kitchen Reassigned', message: 'Order successfully transferred to selected facility.' });
      setIsKitchenModalOpen(false);
    },
    onError: (err) => addToast({ type: 'danger', title: 'Reassignment Failed', message: err.message }),
  });

  const reassignRaiderMutation = useMutation({
    mutationFn: () =>
      ordersService.reassignRaider(order.id, selectedRaiderId, raiderReason, `${user?.firstName} ${user?.lastName}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['orderDetail', id]);
      addToast({ type: 'success', title: 'Raider Dispatched', message: 'Delivery partner reassigned successfully.' });
      setIsRaiderModalOpen(false);
    },
    onError: (err) => addToast({ type: 'danger', title: 'Dispatch Failed', message: err.message }),
  });

  const cancelMutation = useMutation({
    mutationFn: (reason) =>
      ordersService.cancelOrder(order.id, reason, `${user?.firstName} ${user?.lastName}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['orderDetail', id]);
      addToast({ type: 'success', title: 'Order Cancelled', message: 'Refund initiated back to customer.' });
      setIsCancelModalOpen(false);
    },
    onError: (err) => addToast({ type: 'danger', title: 'Cancellation Failed', message: err.message }),
  });

  if (isOrderLoading || !order) {
    return (
      <div style={{ padding: '32px', textAlign: 'center' }}>
        <p>Loading order details...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Header & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
                Order #{order.id}
              </h1>
              <StatusBadge variant={ORDER_STATUS_VARIANTS[order.status]}>
                {ORDER_STATUS_LABELS[order.status]}
              </StatusBadge>
            </div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Placed on {formatDate(order.createdAt)} • {order.cityName}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button variant="secondary" onClick={() => setIsRaiderModalOpen(true)}>
              Reassign Raider
            </Button>
            <Button variant="danger" onClick={() => setIsCancelModalOpen(true)}>
              Cancel Order
            </Button>
          </div>
        )}
      </div>

      {/* Grid: Details Left, Timeline Right */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Customer & Address Card */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={18} color="var(--pink-700)" /> Customer & Delivery Details
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '14px' }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>CUSTOMER NAME</div>
                <div style={{ fontWeight: 600, marginTop: '2px' }}>{order.customerName}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>PHONE NUMBER</div>
                <div style={{ fontWeight: 600, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Phone size={14} /> {order.customerPhone}
                </div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>DELIVERY ADDRESS</div>
                <div style={{ fontWeight: 500, marginTop: '2px', display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                  <MapPin size={16} color="var(--pink-500)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{order.deliveryAddress}</span>
                </div>
              </div>
              {order.deliveryNotes && (
                <div style={{ gridColumn: 'span 2', backgroundColor: 'var(--surface-alt)', padding: '10px', borderRadius: '6px', fontSize: '13px' }}>
                  <strong>Notes:</strong> {order.deliveryNotes}
                </div>
              )}
            </div>
          </div>

          {/* Items & Invoice Breakdown */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Ordered Items</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                  <th style={{ padding: '8px 0' }}>ITEM</th>
                  <th style={{ padding: '8px 0', textAlign: 'center' }}>QTY</th>
                  <th style={{ padding: '8px 0', textAlign: 'right' }}>PRICE</th>
                  <th style={{ padding: '8px 0', textAlign: 'right' }}>TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 0', fontWeight: 500 }}>{item.dishName}</td>
                    <td style={{ padding: '12px 0', textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ padding: '12px 0', textAlign: 'right' }}>{formatCurrency(item.price)}</td>
                    <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: 600 }}>{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Price Calculations */}
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                  <span>Coupon Discount</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Taxes (5% GST)</span>
                <span>{formatCurrency(order.taxes)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Delivery Fee</span>
                <span>{formatCurrency(order.deliveryFee)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '16px', borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
                <span>Total Amount Paid</span>
                <span style={{ color: 'var(--pink-700)' }}>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Customer Review & Feedback */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Star size={18} color="#F59E0B" /> Customer Review & Rating
            </h2>
            {order.review ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div style={{ backgroundColor: 'var(--surface-alt)', padding: '12px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>FOOD RATING</div>
                    <div style={{ fontSize: '16px', fontWeight: 700, marginTop: '4px', color: '#B45309' }}>
                      {order.review.foodRating != null ? `★ ${order.review.foodRating} / 5` : 'Not rated'}
                    </div>
                  </div>
                  <div style={{ backgroundColor: 'var(--surface-alt)', padding: '12px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
                      RIDER RATING {order.review.riderName ? `(${order.review.riderName})` : ''}
                    </div>
                    <div style={{ fontSize: '16px', fontWeight: 700, marginTop: '4px', color: 'var(--pink-700)' }}>
                      {order.review.riderRating != null ? `★ ${order.review.riderRating} / 5` : 'Not rated'}
                    </div>
                  </div>
                </div>
                {Array.isArray(order.review.foodTags) && order.review.foodTags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {order.review.foodTags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '999px',
                          fontSize: '12px',
                          fontWeight: 600,
                          backgroundColor: '#FFF7ED',
                          color: '#C2410C',
                          border: '1px solid #FED7AA',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {order.review.comment && (
                  <div style={{ backgroundColor: 'var(--surface-alt)', padding: '12px', borderRadius: '8px', fontSize: '13px', fontStyle: 'italic' }}>
                    "{order.review.comment}"
                  </div>
                )}
              </div>
            ) : (
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
                No customer review submitted yet.
              </p>
            )}
          </div>
        </div>

        {/* Right Sidebar: Kitchen, Raider, Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Assigned Kitchen */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '16px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, marginBottom: '8px' }}>
              <Store size={18} color="var(--pink-700)" /> Fulfilling Kitchen
            </div>
            <div style={{ fontSize: '14px', fontWeight: 600 }}>{order.kitchenName}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>Facility ID: {order.kitchenId}</div>
          </div>

          {/* Assigned Raider */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '16px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, marginBottom: '8px' }}>
              <Bike size={18} color="var(--pink-700)" /> Delivery Partner
            </div>
            {order.raiderName ? (
              <>
                <div style={{ fontSize: '14px', fontWeight: 600 }}>{order.raiderName}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>Raider ID: {order.raiderId}</div>
              </>
            ) : (
              <div style={{ fontSize: '13px', color: 'var(--warning)', fontWeight: 500 }}>
                Pending raider assignment
              </div>
            )}
          </div>

          {/* Live Order Timeline */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '16px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, marginBottom: '16px' }}>
              <Clock size={18} color="var(--pink-700)" /> Order Timeline
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {order.timeline?.map((step, index) => (
                <div key={index} style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ marginTop: '2px', color: 'var(--pink-500)' }}>
                    <CheckCircle2 size={16} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-strong)' }}>
                      {ORDER_STATUS_LABELS[step.status] || step.status}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {formatDate(step.timestamp, 'time')} • {step.actor || 'System'}
                    </div>
                    {step.notes && (
                      <div style={{ fontSize: '12px', color: 'var(--text-body)', marginTop: '2px', fontStyle: 'italic' }}>
                        "{step.notes}"
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Reassign Kitchen */}
      <Modal
        isOpen={isKitchenModalOpen}
        onClose={() => setIsKitchenModalOpen(false)}
        title="Reassign Cloud Kitchen Facility"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsKitchenModalOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => reassignKitchenMutation.mutate()}
              isLoading={reassignKitchenMutation.isPending}
              disabled={!selectedKitchenId || !kitchenReason.trim()}
            >
              Reassign Facility
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Select
            label="Select Alternate Kitchen"
            required
            value={selectedKitchenId}
            onChange={(e) => setSelectedKitchenId(e.target.value)}
          >
            <option value="">-- Choose Cloud Kitchen --</option>
            {kitchens.map((k) => (
              <option key={k.id} value={k.id}>{k.name} ({k.status})</option>
            ))}
          </Select>
          <Textarea
            label="Administrative Reason"
            required
            placeholder="Specify reason for facility transfer..."
            value={kitchenReason}
            onChange={(e) => setKitchenReason(e.target.value)}
          />
        </div>
      </Modal>

      {/* Modal: Reassign Raider */}
      <Modal
        isOpen={isRaiderModalOpen}
        onClose={() => setIsRaiderModalOpen(false)}
        title="Reassign Delivery Partner"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsRaiderModalOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => reassignRaiderMutation.mutate()}
              isLoading={reassignRaiderMutation.isPending}
              disabled={!selectedRaiderId || !raiderReason.trim()}
            >
              Dispatch Partner
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Select
            label="Select Delivery Raider"
            required
            value={selectedRaiderId}
            onChange={(e) => setSelectedRaiderId(e.target.value)}
          >
            <option value="">-- Choose Active Raider --</option>
            {raiders.filter(r => r.status !== 'OFFLINE').map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.status}{r.activeOrderCount > 0 ? ` · ${r.activeOrderCount} active` : r.activeOrderId ? ` · ${r.activeOrderId}` : ''})
              </option>
            ))}
          </Select>
          <Textarea
            label="Administrative Reason"
            required
            placeholder="Specify reason for rider reassignment..."
            value={raiderReason}
            onChange={(e) => setRaiderReason(e.target.value)}
          />
        </div>
      </Modal>

      {/* Reason-Required Order Cancellation Dialog */}
      <ConfirmDialog
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title={`Cancel Order #${order.id}?`}
        description="Cancelling will immediately inform the kitchen chef, cancel delivery assignment, and refund the customer."
        confirmLabel="Cancel Order & Refund"
        confirmVariant="danger"
        requireReason={true}
        isLoading={cancelMutation.isPending}
        onConfirm={(reason) => cancelMutation.mutate(reason)}
      />
    </div>
  );
}

