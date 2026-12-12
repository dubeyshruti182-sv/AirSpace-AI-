import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  MapPin,
  Plus,
  Check,
  CreditCard,
  Banknote,
  Smartphone,
  Building2,
  AlertCircle,
  Truck,
  ShieldCheck,
  ArrowRight,
  Edit2,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { addressService } from '../services/addressService';
import { orderService } from '../services/orderService';
import { authService } from '../services/authService';
import { Address, PaymentMethod } from '../types';


declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
  handler: (response: RazorpayResponse) => void | Promise<void>;
}

interface RazorpayInstance {
  open: () => void;
  on?: (event: string, callback: (response: unknown) => void) => void;
}

const RAZORPAY_SCRIPT_ID = 'razorpay-checkout-js';
const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

const loadRazorpayScript = (): Promise<boolean> =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.getElementById(RAZORPAY_SCRIPT_ID);
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true), { once: true });
      existingScript.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = RAZORPAY_SCRIPT_ID;
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    refreshCart,
    setCurrentPage,
    navigateToCart,
    setLastConfirmedOrder,
  } = useApp();

  // Address state
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressLoading, setAddressLoading] = useState(true);

  // Address form fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [apartment, setApartment] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  // Load addresses on mount
  useEffect(() => {
    let isMounted = true;
    const loadAddresses = async () => {
      try {
        setAddressLoading(true);
        const list = await addressService.getAddresses();
        if (isMounted) {
          setAddresses(list);
          if (list.length > 0) {
            const def = list.find((a) => a.isDefault) || list[0];
            setSelectedAddressId(def.id);
          } else {
            setIsAddingAddress(true);
          }
        }
      } catch (err) {
        console.error('[Checkout] Failed to load addresses:', err);
      } finally {
        if (isMounted) setAddressLoading(false);
      }
    };

    loadAddresses();
    return () => {
      isMounted = false;
    };
  }, []);

  const resetForm = () => {
    setFullName('');
    setPhone('');
    setAddressLine('');
    setApartment('');
    setArea('');
    setCity('');
    setState('');
    setPincode('');
    setFormError(null);
    setIsAddingAddress(false);
    setEditingAddressId(null);
  };

  const handleEditAddress = (addr: Address) => {
    setEditingAddressId(addr.id);
    setFullName(addr.fullName);
    setPhone(addr.phone);
    setAddressLine(addr.addressLine);
    setApartment(addr.apartment || '');
    setArea(addr.area || '');
    setCity(addr.city);
    setState(addr.state);
    setPincode(addr.pincode);
    setFormError(null);
    setIsAddingAddress(true);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation
    if (!fullName.trim()) return setFormError('Full name is required.');
    if (!phone.trim() || phone.trim().length < 10)
      return setFormError('Valid 10-digit mobile number is required.');
    if (!addressLine.trim()) return setFormError('Street address is required.');
    if (!city.trim()) return setFormError('City is required.');
    if (!state.trim()) return setFormError('State is required.');
    if (!pincode.trim() || pincode.trim().length < 6)
      return setFormError('Valid 6-digit postal pincode is required.');

    try {
      if (editingAddressId) {
        const updated = await addressService.updateAddress(editingAddressId, {
          fullName,
          phone,
          addressLine,
          apartment,
          area,
          city,
          state,
          pincode,
        });
        setAddresses((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
        setSelectedAddressId(updated.id);
      } else {
        const created = await addressService.addAddress({
          fullName,
          phone,
          addressLine,
          apartment,
          area,
          city,
          state,
          pincode,
          isDefault: addresses.length === 0,
        });
        setAddresses((prev) => [created, ...prev]);
        setSelectedAddressId(created.id);
      }
      resetForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save address.');
    }
  };

  const handleDeleteAddress = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await addressService.deleteAddress(id);
      setAddresses((prev) => {
        const updated = prev.filter((a) => a.id !== id);
        if (selectedAddressId === id) {
          setSelectedAddressId(updated.length > 0 ? updated[0].id : null);
        }
        return updated;
      });
    } catch (err) {
      console.error('Failed to delete address:', err);
    }
  };

  const handleConfirmOrder = async () => {
    if (!selectedAddressId) {
      setOrderError('Please select or add a delivery address.');
      return;
    }

    try {
      setIsPlacingOrder(true);
      setOrderError(null);

      // COD continues through the existing order API.
      if (paymentMethod === 'cod') {
        const order = await orderService.createOrder(selectedAddressId, paymentMethod);
        setLastConfirmedOrder(order);
        await refreshCart();
        setCurrentPage('order_confirmation');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Online payments use Razorpay.
      const razorpayLoaded = await loadRazorpayScript();

      if (!razorpayLoaded || !window.Razorpay) {
        throw new Error(
          'Razorpay Checkout could not be loaded. Please check your internet connection and try again.'
        );
      }

      const headers = await authService.getAuthHeaders();

      const createOrderResponse = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          addressId: selectedAddressId,
          paymentMethod,
        }),
      });

      const createOrderData = await createOrderResponse.json().catch(() => ({}));

      if (!createOrderResponse.ok) {
        throw new Error(
          createOrderData?.error ||
            createOrderData?.message ||
            'Unable to create online payment order.'
        );
      }

      if (!createOrderData?.razorpayOrderId || !createOrderData?.keyId) {
        throw new Error('Invalid payment gateway response from server.');
      }

      const selectedAddress = addresses.find((address) => address.id === selectedAddressId);

      const razorpayOptions: RazorpayOptions = {
        key: createOrderData.keyId,
        amount: Number(createOrderData.amount),
        currency: createOrderData.currency || 'INR',
        name: 'AirSpace AI',
        description: 'Furniture Order Payment',
        order_id: createOrderData.razorpayOrderId,
        prefill: {
          name: selectedAddress?.fullName || fullName || undefined,
          contact: selectedAddress?.phone || phone || undefined,
        },
        notes: {
          addressId: selectedAddressId,
          paymentMethod,
        },
        theme: {
          color: '#1E1B18',
        },
        modal: {
          ondismiss: () => {
            setIsPlacingOrder(false);
            setOrderError('Payment was cancelled. Your order has not been placed.');
          },
        },
        handler: async (response) => {
          try {
            setOrderError(null);
            setIsPlacingOrder(true);

            // Razorpay normally returns these three fields after a successful
            // Checkout payment. Keep the order id fallback from our server
            // response, but never invent a payment id or signature.
            const razorpayPaymentId = String(
              response?.razorpay_payment_id || ''
            ).trim();

            const razorpayOrderId = String(
              response?.razorpay_order_id ||
                createOrderData?.razorpayOrderId ||
                ''
            ).trim();

            const razorpaySignature = String(
              response?.razorpay_signature || ''
            ).trim();

            console.log('[Checkout] Razorpay success response keys:', {
              keys:
                response && typeof response === 'object'
                  ? Object.keys(response)
                  : [],
              hasPaymentId: Boolean(razorpayPaymentId),
              hasOrderId: Boolean(razorpayOrderId),
              hasSignature: Boolean(razorpaySignature),
            });

            if (
              !razorpayPaymentId ||
              !razorpayOrderId ||
              !razorpaySignature
            ) {
              throw new Error(
                'Razorpay payment completed, but verification details were incomplete. Please try the payment again.'
              );
            }

            const verifyHeaders =
              await authService.getAuthHeaders();

            const verifyResponse = await fetch(
              '/api/payment/verify',
              {
                method: 'POST',
                headers: verifyHeaders,
                body: JSON.stringify({
                  // These names match the frontend/server payment API.
                  razorpayOrderId,
                  razorpayPaymentId,
                  razorpaySignature,
                  addressId: selectedAddressId,
                  paymentMethod,
                }),
              }
            );

            const verifyData =
              await verifyResponse.json().catch(() => ({}));

            if (!verifyResponse.ok) {
              throw new Error(
                verifyData?.error ||
                  verifyData?.message ||
                  'Payment verification failed.'
              );
            }

            if (!verifyData?.order) {
              throw new Error(
                'Payment succeeded, but the order confirmation was not returned by the server.'
              );
            }

            setLastConfirmedOrder(verifyData.order);
            await refreshCart();
            setCurrentPage('order_confirmation');
            window.scrollTo({
              top: 0,
              behavior: 'smooth',
            });
          } catch (err) {
            console.error(
              '[Checkout] Payment verification failed:',
              err
            );

            setOrderError(
              err instanceof Error
                ? err.message
                : 'Payment was received, but order verification failed. Please contact support with your payment ID.'
            );
          } finally {
            setIsPlacingOrder(false);
          }
        },
      };

      const razorpay = new window.Razorpay(razorpayOptions);

      if (razorpay.on) {
        razorpay.on('payment.failed', (response: any) => {
          console.error('[Checkout] Razorpay payment failed:', response);
          const description =
            response?.error?.description || 'Razorpay payment failed.';
          setOrderError(description);
          setIsPlacingOrder(false);
        });
      }

      razorpay.open();
    } catch (err) {
      console.error('[Checkout] Failed to start payment:', err);
      setOrderError(err instanceof Error ? err.message : 'Unable to start payment.');
      setIsPlacingOrder(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#1E1B18]">Cart is Empty</h2>
        <p className="text-xs text-[#797167]">Add furniture pieces to your cart before proceeding to checkout.</p>
        <button
          onClick={() => setCurrentPage('furniture')}
          className="px-6 py-3 rounded-2xl bg-[#1E1B18] text-white text-xs font-semibold"
        >
          Explore Furniture
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-28 md:pb-20 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={navigateToCart}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Cart</span>
        </button>

        <span className="text-xs font-semibold text-[#B28B67] uppercase tracking-wider">
          Checkout Process
        </span>
      </div>

      <div className="space-y-1">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
          Complete Your Order
        </h1>
        <p className="text-xs sm:text-sm text-[#797167]">
          Confirm your delivery address and preferred settlement method.
        </p>
      </div>

      {orderError && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-xs font-medium flex items-start gap-2.5 animate-in fade-in duration-200">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{orderError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Flow: Step 1 Address + Step 2 Payment */}
        <div className="lg:col-span-7 space-y-8">
          {/* STEP 1: Delivery Address */}
          <div className="p-6 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-[#1E1B18] text-white flex items-center justify-center font-bold text-xs">
                  1
                </div>
                <h2 className="font-serif text-xl font-bold text-[#1E1B18]">
                  Delivery Address
                </h2>
              </div>

              {!isAddingAddress && addresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setIsAddingAddress(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#B28B67] hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Address</span>
                </button>
              )}
            </div>

            {/* Saved Addresses List */}
            {addressLoading ? (
              <div className="py-6 flex justify-center">
                <div className="w-6 h-6 border-2 border-[#1E1B18] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : !isAddingAddress && addresses.length > 0 ? (
              <div className="space-y-3">
                {addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        isSelected
                          ? 'bg-white border-[#1E1B18] ring-1 ring-[#1E1B18] shadow-xs'
                          : 'bg-[#F4EFEB]/60 border-[#E6DFD5] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-4 h-4 rounded-full border mt-1 flex items-center justify-center ${
                            isSelected
                              ? 'border-[#1E1B18] bg-[#1E1B18]'
                              : 'border-[#A0988E]'
                          }`}
                        >
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>

                        <div className="space-y-1 text-xs">
                          <div className="font-semibold text-sm text-[#1E1B18] flex items-center gap-2">
                            <span>{addr.fullName}</span>
                            {addr.isDefault && (
                              <span className="text-[10px] font-medium bg-[#EFE9E2] px-2 py-0.5 rounded-md text-[#797167]">
                                Default
                              </span>
                            )}
                          </div>
                          <div className="text-[#797167] leading-relaxed">
                            {addr.apartment ? `${addr.apartment}, ` : ''}
                            {addr.addressLine}
                            {addr.area ? `, ${addr.area}` : ''}
                            <br />
                            {addr.city}, {addr.state} - {addr.pincode}
                          </div>
                          <div className="text-[#1E1B18] font-medium pt-0.5">
                            Mobile: {addr.phone}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditAddress(addr);
                          }}
                          className="p-1.5 rounded-lg text-[#797167] hover:text-[#1E1B18] hover:bg-[#EFE9E2]"
                          title="Edit address"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteAddress(e, addr.id)}
                          className="p-1.5 rounded-lg text-[#797167] hover:text-red-600 hover:bg-[#EFE9E2]"
                          title="Delete address"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}

            {/* Address Form (Add / Edit) */}
            <form
              onSubmit={handleSaveAddress}
              className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E6DFD5] space-y-4 animate-in fade-in duration-200"
            >
                <div className="flex items-center justify-between pb-2 border-b border-[#E6DFD5]">
                  <h3 className="font-serif font-bold text-sm text-[#1E1B18]">
                    {editingAddressId ? 'Edit Address' : 'New Delivery Address'}
                  </h3>
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-xs text-[#797167] hover:text-[#1E1B18]"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                {formError && (
                  <p className="text-xs text-red-600 font-medium">{formError}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-medium text-[#797167] mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full p-2.5 rounded-xl border border-[#E6DFD5] focus:outline-none focus:border-[#B28B67]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-[#797167] mb-1">Mobile Number (10 digits) *</label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 9876543210"
                      className="w-full p-2.5 rounded-xl border border-[#E6DFD5] focus:outline-none focus:border-[#B28B67]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-medium text-[#797167] mb-1">Street Address / Building *</label>
                    <input
                      type="text"
                      required
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder="House / Flat No., Wing, Building Name"
                      className="w-full p-2.5 rounded-xl border border-[#E6DFD5] focus:outline-none focus:border-[#B28B67]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-[#797167] mb-1">Apartment / Floor (Optional)</label>
                    <input
                      type="text"
                      value={apartment}
                      onChange={(e) => setApartment(e.target.value)}
                      placeholder="e.g. Flat 402, 4th Floor"
                      className="w-full p-2.5 rounded-xl border border-[#E6DFD5] focus:outline-none focus:border-[#B28B67]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-[#797167] mb-1">Locality / Landmark (Optional)</label>
                    <input
                      type="text"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="e.g. Near Central Park"
                      className="w-full p-2.5 rounded-xl border border-[#E6DFD5] focus:outline-none focus:border-[#B28B67]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-[#797167] mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Mumbai"
                      className="w-full p-2.5 rounded-xl border border-[#E6DFD5] focus:outline-none focus:border-[#B28B67]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-[#797167] mb-1">State *</label>
                    <input
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="e.g. Maharashtra"
                      className="w-full p-2.5 rounded-xl border border-[#E6DFD5] focus:outline-none focus:border-[#B28B67]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-[#797167] mb-1">Pincode (6 digits) *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 400050"
                      className="w-full p-2.5 rounded-xl border border-[#E6DFD5] focus:outline-none focus:border-[#B28B67]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-4 py-2 rounded-xl text-xs font-medium text-[#797167] hover:bg-[#F4EFEB]"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold hover:bg-[#332F2A]"
                  >
                    Save Address
                  </button>
                </div>
            </form>
          </div>

          {/* STEP 2: Payment Method */}
          <div className="p-6 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-[#1E1B18] text-white flex items-center justify-center font-bold text-xs">
                2
              </div>
              <h2 className="font-serif text-xl font-bold text-[#1E1B18]">
                Select Payment Method
              </h2>
            </div>

            <div className="space-y-3">
              {/* Cash on Delivery (Enabled) */}
              <div
                onClick={() => setPaymentMethod('cod')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  paymentMethod === 'cod'
                    ? 'bg-white border-[#1E1B18] ring-1 ring-[#1E1B18] shadow-xs'
                    : 'bg-[#F4EFEB]/60 border-[#E6DFD5] hover:bg-white'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border mt-1 flex items-center justify-center ${
                    paymentMethod === 'cod' ? 'border-[#1E1B18] bg-[#1E1B18]' : 'border-[#A0988E]'
                  }`}
                >
                  {paymentMethod === 'cod' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>

                <div className="flex-1 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#1E1B18] flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-emerald-700" />
                      Cash on Delivery
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Ready to Order
                    </span>
                  </div>
                  <p className="text-[#797167] leading-relaxed">
                    Settle securely in cash, card, or instant UPI on delivery after your white-glove furniture inspection.
                  </p>
                </div>
              </div>

              {/* UPI */}
              <div
                onClick={() => setPaymentMethod('upi')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  paymentMethod === 'upi'
                    ? 'bg-white border-[#1E1B18] ring-1 ring-[#1E1B18] shadow-xs'
                    : 'bg-[#F4EFEB]/60 border-[#E6DFD5] hover:bg-white'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border mt-1 flex items-center justify-center ${
                    paymentMethod === 'upi' ? 'border-[#1E1B18] bg-[#1E1B18]' : 'border-[#A0988E]'
                  }`}
                >
                  {paymentMethod === 'upi' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>

                <div className="flex-1 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#1E1B18] flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-[#B28B67]" />
                      UPI (GPay, PhonePe, Paytm, BHIM)
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Razorpay Ready
                    </span>
                  </div>
                  <p className="text-[#797167]">
                    Fast QR and VPA checkout.
                  </p>

                  {paymentMethod === 'upi' && (
                    <div className="mt-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] leading-relaxed">
                      Pay securely with UPI through Razorpay. GPay, PhonePe, Paytm and BHIM are supported where available.
                    </div>
                  )}
                </div>
              </div>

              {/* Credit / Debit Card */}
              <div
                onClick={() => setPaymentMethod('card')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  paymentMethod === 'card'
                    ? 'bg-white border-[#1E1B18] ring-1 ring-[#1E1B18] shadow-xs'
                    : 'bg-[#F4EFEB]/60 border-[#E6DFD5] hover:bg-white'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border mt-1 flex items-center justify-center ${
                    paymentMethod === 'card' ? 'border-[#1E1B18] bg-[#1E1B18]' : 'border-[#A0988E]'
                  }`}
                >
                  {paymentMethod === 'card' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>

                <div className="flex-1 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#1E1B18] flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#B28B67]" />
                      Credit / Debit Card (Visa, Mastercard, RuPay, Amex)
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Razorpay Ready
                    </span>
                  </div>
                  <p className="text-[#797167]">
                    Encrypted card payments via RBI-compliant gateway.
                  </p>

                  {paymentMethod === 'card' && (
                    <div className="mt-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] leading-relaxed">
                      Pay securely by credit or debit card through Razorpay. Your card details are handled by Razorpay Checkout.
                    </div>
                  )}
                </div>
              </div>

              {/* Net Banking */}
              <div
                onClick={() => setPaymentMethod('netbanking')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  paymentMethod === 'netbanking'
                    ? 'bg-white border-[#1E1B18] ring-1 ring-[#1E1B18] shadow-xs'
                    : 'bg-[#F4EFEB]/60 border-[#E6DFD5] hover:bg-white'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border mt-1 flex items-center justify-center ${
                    paymentMethod === 'netbanking' ? 'border-[#1E1B18] bg-[#1E1B18]' : 'border-[#A0988E]'
                  }`}
                >
                  {paymentMethod === 'netbanking' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>

                <div className="flex-1 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#1E1B18] flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#B28B67]" />
                      Net Banking (All Major Indian Banks)
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Razorpay Ready
                    </span>
                  </div>
                  <p className="text-[#797167]">
                    Direct institutional bank transfer.
                  </p>

                  {paymentMethod === 'netbanking' && (
                    <div className="mt-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] leading-relaxed">
                      Pay securely using supported Indian banks through Razorpay Net Banking.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary & Final Confirmation CTA */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 sm:p-7 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] space-y-5 sticky top-20 shadow-xs">
            <h2 className="font-serif text-xl font-bold text-[#1E1B18]">
              Order Summary
            </h2>

            {/* Items preview snippet */}
            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={item.product?.imageUrl || (item as any).imageUrl}
                      alt={item.product?.name || 'Item'}
                      className="w-9 h-9 rounded-lg object-cover border border-[#E6DFD5] shrink-0"
                    />
                    <div className="truncate">
                      <div className="font-semibold text-[#1E1B18] truncate">
                        {item.product?.name || 'Piece'}
                      </div>
                      <span className="text-[#797167] text-[11px]">Qty: {item.quantity}</span>
                    </div>
                  </div>
                  <span className="font-semibold text-[#1E1B18] shrink-0">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-xs divide-y divide-[#E6DFD5]/70 pt-2 border-t border-[#E6DFD5]">
              <div className="flex items-center justify-between pt-1">
                <span className="text-[#797167]">Subtotal</span>
                <span className="font-semibold text-[#1E1B18]">
                  ₹{cart.subtotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="text-[#797167] flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#B28B67]" />
                  White-Glove Delivery
                </span>
                <span className="font-semibold text-[#1E1B18]">
                  {cart.deliveryFee === 0 ? 'FREE' : `₹${cart.deliveryFee.toLocaleString('en-IN')}`}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="text-[#797167]">GST (18%)</span>
                <span className="font-semibold text-[#1E1B18]">
                  ₹{cart.tax.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-4 text-sm sm:text-base font-bold text-[#1E1B18]">
                <span>Total Payable</span>
                <span className="text-xl font-extrabold text-[#1E1B18]">
                  ₹{cart.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Confirm Order Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleConfirmOrder}
                disabled={isPlacingOrder || !selectedAddressId}
                className="w-full py-4 px-6 rounded-2xl bg-[#1E1B18] hover:bg-[#332F2A] disabled:bg-gray-300 text-white text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 shadow-md active:scale-98"
              >
                {isPlacingOrder ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing Order...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 text-[#B28B67]" />
                    <span>Confirm Order</span>
                  </>
                )}
              </button>

              <div className="pt-3 text-center">
                <span className="text-[11px] text-[#797167] flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B28B67]" />
                  Online payments are securely processed by Razorpay. Card credentials are not stored by AirSpace AI.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
 