import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Package,
  Calendar,
  ChevronRight,
  Sparkles,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { orderService } from '../services/orderService';
import { Order, OrderStatus } from '../types';

export const MyOrdersPage: React.FC = () => {
  const { setCurrentPage, navigateToOrderDetails } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadOrders = async () => {
      try {
        setIsLoading(true);
        const list = await orderService.getOrders();
        if (isMounted) setOrders(list);
      } catch (err) {
        console.error('[MyOrders] Failed to load orders:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadOrders();
    return () => {
      isMounted = false;
    };
  }, []);

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'Order Placed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 text-[11px] font-semibold border border-blue-200">
            <Clock className="w-3 h-3" />
            <span>Order Placed</span>
          </span>
        );
      case 'Confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-semibold border border-emerald-200">
            <CheckCircle className="w-3 h-3" />
            <span>Confirmed</span>
          </span>
        );
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 text-[11px] font-semibold border border-indigo-200">
            <Sparkles className="w-3 h-3" />
            <span>Processing</span>
          </span>
        );
      case 'Shipped':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-semibold border border-amber-200">
            <Truck className="w-3 h-3" />
            <span>Shipped</span>
          </span>
        );
      case 'Out for Delivery':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-purple-800 text-[11px] font-semibold border border-purple-200">
            <Truck className="w-3 h-3" />
            <span>Out for Delivery</span>
          </span>
        );
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-semibold border border-emerald-200">
            <CheckCircle className="w-3 h-3" />
            <span>Delivered</span>
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-[11px] font-semibold border border-red-200">
            <XCircle className="w-3 h-3" />
            <span>Cancelled</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 text-[11px] font-semibold">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-28 md:pb-20 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrentPage('profile')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Profile</span>
        </button>

        <span className="text-xs text-[#797167] font-medium">
          {orders.length} {orders.length === 1 ? 'Order' : 'Orders'} Recorded
        </span>
      </div>

      <div className="space-y-1">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
          My Orders
        </h1>
        <p className="text-xs sm:text-sm text-[#797167]">
          Track status and review delivery schedules for your architectural furniture pieces.
        </p>
      </div>

      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-2 border-[#1E1B18] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium text-[#797167]">Fetching orders...</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="py-20 text-center rounded-3xl border border-dashed border-[#D8CCBE] bg-[#F4EFEB]/40 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#EFE9E2] border border-[#E6DFD5] mx-auto flex items-center justify-center text-[#B28B67]">
            <Package className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <p className="font-serif text-xl font-bold text-[#1E1B18]">
              No orders placed yet
            </p>
            <p className="text-xs text-[#797167] leading-relaxed">
              When you purchase pieces from our catalogue, track their white-glove delivery milestones right here.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCurrentPage('furniture')}
            className="px-6 py-3 rounded-2xl bg-[#1E1B18] hover:bg-[#332F2A] text-white text-xs font-semibold shadow-md transition-all active:scale-98"
          >
            Explore Catalogue
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const formattedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });

            return (
              <div
                key={order.id}
                onClick={() => navigateToOrderDetails(order.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigateToOrderDetails(order.id)}
                className="p-5 sm:p-6 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] hover:border-[#D5C9BC] transition-all hover:shadow-md cursor-pointer space-y-4"
              >
                {/* Top Bar: ID, Date, Status */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E6DFD5]">
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-base sm:text-lg font-bold text-[#1E1B18]">
                      #{order.id}
                    </span>
                    <span className="text-xs text-[#797167] flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#B28B67]" />
                      {formattedDate}
                    </span>
                  </div>

                  <div>{getStatusBadge(order.orderStatus)}</div>
                </div>

                {/* Items Preview */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 overflow-x-auto py-1">
                    {order.items.slice(0, 4).map((item) => (
                      <div
                        key={item.productId}
                        className="w-14 h-14 rounded-xl overflow-hidden bg-[#EFE9E2] border border-[#E6DFD5] shrink-0 relative group"
                        title={`${item.name} (${item.quantity}x)`}
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                        {item.quantity > 1 && (
                          <span className="absolute bottom-1 right-1 px-1 rounded bg-black/70 text-[9px] font-bold text-white">
                            {item.quantity}x
                          </span>
                        )}
                      </div>
                    ))}

                    {order.items.length > 4 && (
                      <div className="w-14 h-14 rounded-xl bg-[#F4EFEB] border border-[#E6DFD5] flex items-center justify-center text-xs font-semibold text-[#797167]">
                        +{order.items.length - 4}
                      </div>
                    )}

                    <div className="pl-2">
                      <div className="text-xs font-semibold text-[#1E1B18] line-clamp-1">
                        {order.items.map((i) => i.name).join(', ')}
                      </div>
                      <span className="text-[11px] text-[#797167]">
                        {order.items.reduce((s, i) => s + i.quantity, 0)} total {order.items.reduce((s, i) => s + i.quantity, 0) === 1 ? 'piece' : 'pieces'}
                      </span>
                    </div>
                  </div>

                  {/* Total & Action */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E6DFD5]">
                    <div className="text-right">
                      <span className="text-[11px] text-[#797167] block uppercase tracking-wider">
                        Total
                      </span>
                      <span className="font-serif text-lg font-bold text-[#1E1B18]">
                        ₹{order.totalAmount.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="w-8 h-8 rounded-xl bg-[#F4EFEB] flex items-center justify-center text-[#B5A99B] group-hover:text-[#1E1B18] group-hover:translate-x-0.5 transition-all">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
