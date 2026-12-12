import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Package,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { orderService } from '../services/orderService';
import { Order, OrderStatus } from '../types';

export const OrderDetailsPage: React.FC = () => {
  const { selectedOrderId, setCurrentPage, navigateToMyOrders } = useApp();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadOrder = async () => {
      if (!selectedOrderId) {
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);
        const data = await orderService.getOrderById(selectedOrderId);
        if (isMounted) setOrder(data);
      } catch (err) {
        console.error('[OrderDetails] Error loading order:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadOrder();
    return () => {
      isMounted = false;
    };
  }, [selectedOrderId]);

  const handleConfirmCancel = async () => {
    if (!order) return;
    try {
      setIsCancelling(true);
      setCancelError(null);
      const updated = await orderService.cancelOrder(order.id);
      setOrder(updated);
      setShowCancelModal(false);
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : 'Could not cancel order.');
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-[#1E1B18] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-medium text-[#797167]">Loading order details...</span>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#1E1B18]">Order Not Found</h2>
        <p className="text-xs text-[#797167]">We could not locate this order in your account.</p>
        <button
          onClick={navigateToMyOrders}
          className="px-6 py-2.5 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold"
        >
          View All Orders
        </button>
      </div>
    );
  }

  const milestones: { status: OrderStatus; label: string }[] = [
    { status: 'Order Placed', label: 'Placed' },
    { status: 'Confirmed', label: 'Confirmed' },
    { status: 'Processing', label: 'Processing' },
    { status: 'Shipped', label: 'Shipped' },
    { status: 'Out for Delivery', label: 'Out for Delivery' },
    { status: 'Delivered', label: 'Delivered' },
  ];

  const currentMilestoneIndex = milestones.findIndex((m) => m.status === order.orderStatus);
  const isCancelled = order.orderStatus === 'Cancelled';
  const canCancel = order.orderStatus === 'Order Placed' || order.orderStatus === 'Confirmed';

  const formattedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-28 md:pb-20 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={navigateToMyOrders}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to My Orders</span>
        </button>

        <span className="text-xs font-semibold text-[#B28B67] uppercase tracking-wider">
          Order Details
        </span>
      </div>

      {/* Main Order Card */}
      <div className="rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] p-6 sm:p-8 space-y-6 shadow-xs">
        {/* Top Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E6DFD5]">
          <div className="space-y-1">
            <span className="text-[11px] text-[#797167] uppercase tracking-wider block">
              Order Identifier
            </span>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B18]">
                #{order.id}
              </h1>
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-semibold ${
                  isCancelled
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                }`}
              >
                {order.orderStatus}
              </span>
            </div>
            <div className="text-xs text-[#797167] flex items-center gap-1.5 pt-0.5">
              <Calendar className="w-3.5 h-3.5 text-[#B28B67]" />
              <span>Placed on {formattedDate}</span>
            </div>
          </div>

          {canCancel && (
            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              className="px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors"
            >
              Cancel Order
            </button>
          )}
        </div>

        {/* Milestone Tracker (if not cancelled) */}
        {!isCancelled ? (
          <div className="py-4 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1E1B18] block">
              Delivery Progress
            </span>
            <div className="overflow-x-auto pb-2 scrollbar-none">
              <div className="flex items-center min-w-[540px] justify-between relative px-2">
                {/* Connecting Track Line */}
                <div className="absolute top-3.5 left-4 right-4 h-0.5 bg-[#E6DFD5] -z-0" />
                <div
                  className="absolute top-3.5 left-4 h-0.5 bg-[#B28B67] transition-all duration-500 -z-0"
                  style={{
                    width: `${Math.max(
                      0,
                      (currentMilestoneIndex / (milestones.length - 1)) * 95
                    )}%`,
                  }}
                />

                {milestones.map((m, idx) => {
                  const isDone = idx <= currentMilestoneIndex;
                  const isCurrent = idx === currentMilestoneIndex;

                  return (
                    <div key={m.status} className="flex flex-col items-center gap-2 relative z-10">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                          isDone
                            ? 'bg-[#1E1B18] text-white'
                            : 'bg-white border-2 border-[#E6DFD5] text-[#A0988E]'
                        } ${isCurrent ? 'ring-4 ring-[#EFE9E2]' : ''}`}
                      >
                        {isDone ? <CheckCircle2 className="w-4 h-4 text-[#B28B67]" /> : idx + 1}
                      </div>
                      <span
                        className={`text-[11px] whitespace-nowrap ${
                          isCurrent
                            ? 'font-bold text-[#1E1B18]'
                            : isDone
                            ? 'text-[#1E1B18]'
                            : 'text-[#A0988E]'
                        }`}
                      >
                        {m.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-center gap-2.5">
            <XCircle className="w-5 h-5 text-red-600 shrink-0" />
            <div>
              <div className="font-bold">This order was cancelled</div>
              <div className="text-red-700 mt-0.5">Inventory stock has been restored to catalogue.</div>
            </div>
          </div>
        )}

        {/* Estimated delivery banner */}
        <div className="p-4 rounded-2xl bg-[#F4EFEB] border border-[#E6DFD5] flex items-center gap-3">
          <Truck className="w-5 h-5 text-[#B28B67] shrink-0" />
          <div className="text-xs">
            <span className="font-semibold text-[#1E1B18] block">Delivery Information</span>
            <span className="text-[#797167]">
              {order.estimatedDelivery || '3-5 Business Days (White-Glove Architectural Delivery)'}
            </span>
          </div>
        </div>

        {/* Ordered items */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1E1B18]">
            Items in this Order ({order.items.length})
          </h3>

          <div className="divide-y divide-[#E6DFD5]/70 border-t border-b border-[#E6DFD5]">
            {order.items.map((item) => (
              <div key={item.productId} className="py-3.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover border border-[#E6DFD5] shrink-0"
                  />
                  <div className="truncate">
                    <div className="font-bold text-[#1E1B18] text-sm truncate">{item.name}</div>
                    <div className="text-[#797167] mt-0.5">
                      ₹{item.price.toLocaleString('en-IN')} × {item.quantity} {item.quantity === 1 ? 'unit' : 'units'}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-bold text-[#1E1B18] text-sm">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Destination & Payment Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
          {/* Shipping Address */}
          <div className="p-4 rounded-2xl bg-[#F4EFEB]/60 border border-[#E6DFD5] space-y-1.5 text-xs">
            <span className="text-[11px] font-semibold text-[#797167] uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B28B67]" />
              Shipping Destination
            </span>
            <div className="font-bold text-[#1E1B18]">{order.shippingAddress.fullName}</div>
            <div className="text-[#797167] leading-relaxed">
              {order.shippingAddress.apartment ? `${order.shippingAddress.apartment}, ` : ''}
              {order.shippingAddress.addressLine}
              {order.shippingAddress.area ? `, ${order.shippingAddress.area}` : ''}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
            </div>
            <div className="text-[#1E1B18] pt-1">Ph: {order.shippingAddress.phone}</div>
          </div>

          {/* Financial Breakdown */}
          <div className="p-4 rounded-2xl bg-[#F4EFEB]/60 border border-[#E6DFD5] space-y-2 text-xs">
            <span className="text-[11px] font-semibold text-[#797167] uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#B28B67]" />
              Settlement Breakdown
            </span>

            <div className="space-y-1 text-[#797167] pt-1">
              <div className="flex justify-between">
                <span>Payment Method</span>
                <span className="font-semibold text-[#1E1B18]">
                  {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{order.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee.toLocaleString('en-IN')}`}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span>₹{order.tax.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E6DFD5] flex justify-between font-bold text-sm text-[#1E1B18]">
              <span>Total Amount</span>
              <span>₹{order.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#1E1B18]">
                Cancel Order #{order.id}?
              </h3>
            </div>

            <p className="text-xs text-[#797167] leading-relaxed">
              Are you sure you want to cancel this order? The reserved inventory stock will be restored to our catalogue immediately.
            </p>

            {cancelError && (
              <p className="text-xs text-red-600 font-medium">{cancelError}</p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                disabled={isCancelling}
                className="px-4 py-2.5 rounded-xl border border-[#E6DFD5] text-xs font-semibold text-[#1E1B18] hover:bg-[#F4EFEB]"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={isCancelling}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
              >
                {isCancelling ? 'Cancelling...' : 'Yes, Cancel Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
