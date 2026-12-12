import React from 'react';
import {
  CheckCircle2,
  Package,
  MapPin,
  CreditCard,
  Truck,
  ArrowRight,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const OrderConfirmationPage: React.FC = () => {
  const { lastConfirmedOrder, setCurrentPage, navigateToOrderDetails } = useApp();

  if (!lastConfirmedOrder) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#1E1B18]">No Recent Order</h2>
        <p className="text-xs text-[#797167]">No recently confirmed order session was found.</p>
        <button
          onClick={() => setCurrentPage('home')}
          className="px-6 py-3 rounded-2xl bg-[#1E1B18] text-white text-xs font-semibold"
        >
          Return to Home
        </button>
      </div>
    );
  }

  const order = lastConfirmedOrder;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16 pb-28 md:pb-20 space-y-8 animate-in fade-in zoom-in-95 duration-400">
      {/* Success Badge & Headline */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B28B67] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>White-Glove Order Placed</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#1E1B18]">
          Order Confirmed
        </h1>
        <p className="text-xs sm:text-sm text-[#797167] max-w-md mx-auto leading-relaxed">
          Thank you for choosing AirSpace AI. We have received your order and our architectural dispatch team is preparing your pieces.
        </p>
      </div>

      {/* Order Details Card */}
      <div className="rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] p-6 sm:p-8 space-y-6 shadow-xs">
        {/* Top Info row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E6DFD5]">
          <div>
            <span className="text-[11px] text-[#797167] uppercase tracking-wider block">
              Order Identifier
            </span>
            <span className="font-serif text-lg sm:text-xl font-bold text-[#1E1B18]">
              #{order.id}
            </span>
          </div>

          <div className="text-right">
            <span className="text-[11px] text-[#797167] uppercase tracking-wider block">
              Total Amount
            </span>
            <span className="font-serif text-lg sm:text-xl font-bold text-[#1E1B18]">
              ₹{order.totalAmount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Estimated delivery banner */}
        <div className="p-4 rounded-2xl bg-[#F4EFEB] border border-[#E6DFD5] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white border border-[#E6DFD5] flex items-center justify-center text-[#B28B67] shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-0.5">
            <span className="font-semibold text-[#1E1B18] block">
              Estimated Delivery
            </span>
            <span className="text-[#797167]">
              {order.estimatedDelivery || '3-5 Business Days (White-Glove Architectural Delivery)'}
            </span>
          </div>
        </div>

        {/* Products list */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1E1B18]">
            Ordered Pieces ({order.items.length})
          </h3>
          <div className="divide-y divide-[#E6DFD5]/70 border-t border-b border-[#E6DFD5]">
            {order.items.map((item) => (
              <div key={item.productId} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover border border-[#E6DFD5] shrink-0"
                  />
                  <div className="truncate">
                    <div className="font-semibold text-[#1E1B18] truncate">
                      {item.name}
                    </div>
                    <span className="text-[#797167] text-[11px]">Quantity: {item.quantity}</span>
                  </div>
                </div>
                <span className="font-semibold text-[#1E1B18] shrink-0">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Address & Payment Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
          {/* Address */}
          <div className="p-4 rounded-2xl bg-[#F4EFEB]/60 border border-[#E6DFD5] space-y-1.5 text-xs">
            <span className="text-[11px] font-semibold text-[#797167] uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B28B67]" />
              Shipping Destination
            </span>
            <div className="font-bold text-[#1E1B18]">{order.shippingAddress.fullName}</div>
            <div className="text-[#797167] leading-relaxed">
              {order.shippingAddress.apartment ? `${order.shippingAddress.apartment}, ` : ''}
              {order.shippingAddress.addressLine}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
            </div>
            <div className="text-[#1E1B18] pt-1">
              Ph: {order.shippingAddress.phone}
            </div>
          </div>

          {/* Payment */}
          <div className="p-4 rounded-2xl bg-[#F4EFEB]/60 border border-[#E6DFD5] space-y-1.5 text-xs">
            <span className="text-[11px] font-semibold text-[#797167] uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#B28B67]" />
              Payment Details
            </span>
            <div className="font-bold text-[#1E1B18]">
              {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
            </div>
            <div className="text-[#797167]">
              Status: <span className="font-semibold text-amber-700">Payment on Delivery</span>
            </div>
            <div className="text-[#797167] pt-2 border-t border-[#E6DFD5]/60 flex items-center justify-between">
              <span>Total Payable</span>
              <span className="font-bold text-[#1E1B18]">₹{order.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation CTA Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => navigateToOrderDetails(order.id)}
          className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-[#1E1B18] hover:bg-[#332F2A] text-white text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 shadow-md active:scale-98"
        >
          <span>View Order Details</span>
          <ArrowRight className="w-4 h-4 text-[#B28B67]" />
        </button>

        <button
          type="button"
          onClick={() => setCurrentPage('furniture')}
          className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-[#FAF8F5] hover:bg-[#F4EFEB] text-[#1E1B18] text-xs sm:text-sm font-semibold border border-[#E6DFD5] transition-all inline-flex items-center justify-center gap-2"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Continue Shopping</span>
        </button>
      </div>
    </div>
  );
};
