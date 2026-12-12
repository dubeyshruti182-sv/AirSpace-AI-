import React, { useState } from 'react';
import {
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CartPage: React.FC = () => {
  const {
    cart,
    cartLoading,
    updateCartQuantity,
    removeFromCart,
    setCurrentPage,
    navigateToCheckout,
    navigateToFurnitureDetails,
  } = useApp();

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleQuantityChange = async (productId: string, newQuantity: number) => {
    try {
      setUpdatingId(productId);
      setErrorMsg(null);
      await updateCartQuantity(productId, newQuantity);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update quantity.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      setUpdatingId(productId);
      setErrorMsg(null);
      await removeFromCart(productId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to remove item.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (cartLoading && !cart) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-[#1E1B18] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-medium text-[#797167]">Loading your cart...</span>
      </div>
    );
  }

  const items = cart?.items || [];
  const isCartEmpty = items.length === 0;

  if (isCartEmpty || !cart) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-28 md:pb-20 space-y-8 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCurrentPage('furniture')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </button>
        </div>

        <div className="space-y-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
            Your Shopping Cart
          </h1>
          <p className="text-xs sm:text-sm text-[#797167]">
            Review selected architectural furnishings and schedule white-glove delivery.
          </p>
        </div>

        <div className="py-20 text-center rounded-3xl border border-dashed border-[#D8CCBE] bg-[#F4EFEB]/40 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#EFE9E2] border border-[#E6DFD5] mx-auto flex items-center justify-center text-[#B28B67]">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <p className="font-serif text-xl font-bold text-[#1E1B18]">
              Your cart is currently empty
            </p>
            <p className="text-xs text-[#797167] leading-relaxed">
              Explore our curated catalogue of sofas, beds, travertine tables, and lighting designed for quiet luxury living.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCurrentPage('furniture')}
            className="px-6 py-3 rounded-2xl bg-[#1E1B18] hover:bg-[#332F2A] text-white text-xs font-semibold shadow-md transition-all active:scale-98"
          >
            Explore Furniture Collection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-28 md:pb-20 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrentPage('furniture')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Continue Shopping</span>
        </button>

        <span className="text-xs text-[#797167] font-medium">
          {items.length} {items.length === 1 ? 'Unique Item' : 'Unique Items'}
        </span>
      </div>

      <div className="space-y-1">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
          Your Shopping Cart
        </h1>
        <p className="text-xs sm:text-sm text-[#797167]">
          Review selected architectural furnishings and schedule white-glove delivery.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium animate-in fade-in duration-200">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-7 space-y-4">
          {items.map((item) => {
            const product = item.product;
            const isUpdating = updatingId === item.productId;
            const maxStock = product?.stock || 99;

            return (
              <div
                key={item.productId}
                className="p-4 sm:p-5 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] hover:border-[#D5C9BC] transition-all flex flex-col sm:flex-row items-start sm:items-center gap-4 relative"
              >
                {/* Thumbnail */}
                <div
                  onClick={() => navigateToFurnitureDetails(item.productId)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && navigateToFurnitureDetails(item.productId)}
                  className="w-24 h-24 rounded-2xl overflow-hidden bg-[#EFE9E2] border border-[#E6DFD5] shrink-0 cursor-pointer"
                >
                  <img
                    src={product?.imageUrl || (item as any).imageUrl}
                    alt={product?.name || 'Product'}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  <span className="text-[10px] font-semibold text-[#B28B67] uppercase tracking-wider">
                    {product?.category?.replace('_', ' ') || 'Furnishing'}
                  </span>
                  <h3
                    onClick={() => navigateToFurnitureDetails(item.productId)}
                    className="font-serif text-base sm:text-lg font-bold text-[#1E1B18] truncate cursor-pointer hover:text-[#B28B67] transition-colors"
                  >
                    {product?.name || 'Architectural Piece'}
                  </h3>
                  <div className="text-xs text-[#797167]">
                    ₹{item.price.toLocaleString('en-IN')} each
                  </div>

                  {/* Stock note */}
                  {product && product.stock <= 5 && (
                    <span className="text-[10px] font-medium text-amber-700">
                      Only {product.stock} units left in inventory
                    </span>
                  )}
                </div>

                {/* Quantity & Total */}
                <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E6DFD5]">
                  {/* Quantity controls */}
                  <div className="inline-flex items-center rounded-xl bg-[#F4EFEB] border border-[#E6DFD5] p-1">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                      disabled={isUpdating}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#1E1B18] hover:bg-white disabled:opacity-40 transition-colors"
                      title={item.quantity === 1 ? 'Remove item' : 'Decrease quantity'}
                    >
                      {item.quantity === 1 ? (
                        <Trash2 className="w-3 h-3 text-red-600" />
                      ) : (
                        <Minus className="w-3 h-3" />
                      )}
                    </button>

                    <span className="w-8 text-center text-xs font-semibold text-[#1E1B18]">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                      disabled={isUpdating || item.quantity >= maxStock}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#1E1B18] hover:bg-white disabled:opacity-40 transition-colors"
                      title="Increase quantity"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Total item price */}
                  <div className="text-right min-w-[80px]">
                    <div className="text-sm font-bold text-[#1E1B18]">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.productId)}
                      disabled={isUpdating}
                      className="text-[11px] text-[#A0988E] hover:text-red-600 transition-colors mt-0.5"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 sm:p-7 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] space-y-5 sticky top-20 shadow-xs">
            <h2 className="font-serif text-xl font-bold text-[#1E1B18]">
              Order Summary
            </h2>

            <div className="space-y-3 text-xs divide-y divide-[#E6DFD5]/70">
              <div className="flex items-center justify-between pt-1">
                <span className="text-[#797167]">Subtotal</span>
                <span className="font-semibold text-[#1E1B18]">
                  ₹{cart.subtotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3">
                <div className="space-y-0.5">
                  <span className="text-[#797167] flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#B28B67]" />
                    White-Glove Delivery
                  </span>
                  {cart.deliveryFee === 0 && (
                    <span className="text-[10px] text-emerald-700 block font-medium">
                      Complimentary (Orders above ₹10,000)
                    </span>
                  )}
                </div>
                <span className="font-semibold text-[#1E1B18]">
                  {cart.deliveryFee === 0 ? 'FREE' : `₹${cart.deliveryFee.toLocaleString('en-IN')}`}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3">
                <div className="space-y-0.5">
                  <span className="text-[#797167]">Estimated GST (18%)</span>
                  <span className="text-[10px] text-[#A0988E] block">
                    Standard luxury furnishings rate
                  </span>
                </div>
                <span className="font-semibold text-[#1E1B18]">
                  ₹{cart.tax.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-4 text-sm sm:text-base font-bold text-[#1E1B18]">
                <span>Grand Total</span>
                <span className="text-xl font-extrabold text-[#1E1B18]">
                  ₹{cart.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={navigateToCheckout}
                className="w-full py-4 px-6 rounded-2xl bg-[#1E1B18] hover:bg-[#332F2A] text-white text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 shadow-md active:scale-98"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4 text-[#B28B67]" />
              </button>

              <button
                type="button"
                onClick={() => setCurrentPage('furniture')}
                className="w-full py-3 px-4 rounded-xl bg-[#F4EFEB] hover:bg-[#EAE2D8] text-[#1E1B18] text-xs font-semibold transition-colors"
              >
                Continue Shopping
              </button>
            </div>

            {/* Trust badges */}
            <div className="pt-2 border-t border-[#E6DFD5] flex items-center justify-around text-[10px] text-[#797167]">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B28B67]" />
                <span>Secure Checkout</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#B28B67]" />
                <span>Verified Architecture</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
