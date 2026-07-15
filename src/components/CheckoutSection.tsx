import React, { useState } from 'react';
import { CreditCard, Truck, ShieldCheck, ShoppingCart, Loader2, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useCart } from './CartContext';
import { useAuth } from './AuthContext';
import { Product, ShippingAddress, Order } from '../types';

interface CheckoutSectionProps {
  products: Product[];
  onBackToShop: () => void;
  onViewOrders: () => void;
  onOrderSuccess: () => void;
}

export const CheckoutSection: React.FC<CheckoutSectionProps> = ({
  products,
  onBackToShop,
  onViewOrders,
  onOrderSuccess
}) => {
  const { cart, getCartTotal, clearCart } = useCart();
  const { getAuthHeaders } = useAuth();

  const [address, setAddress] = useState<ShippingAddress>({
    name: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'United States'
  });

  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);

  const subtotal = getCartTotal(products);
  const shippingFee = subtotal >= 150 ? 0 : 15;
  const total = subtotal + shippingFee;

  const cartItemsDetailed = cart.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    return {
      ...item,
      product
    };
  }).filter(item => item.product !== undefined);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAddress(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Front-end validations
    if (!address.name || !address.street || !address.city || !address.state || !address.zip) {
      setError('Please fill in all shipping address fields.');
      return;
    }

    if (paymentMethod === 'Credit Card') {
      if (!cardName || !cardNumber || !cardExpiry || !cardCvv) {
        setError('Please fill in all payment card fields.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          items: cart.map(item => ({ productId: item.productId, quantity: item.quantity })),
          shippingAddress: address,
          paymentMethod
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Checkout process failed.');
      }

      // Order created successfully!
      setCreatedOrder(data);
      clearCart();
      onOrderSuccess();
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during checkout.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success Screen
  if (createdOrder) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 mb-6">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h2 className="font-display font-bold text-3xl text-slate-900">Order Confirmed!</h2>
        <p className="mt-3 text-slate-600 max-w-lg mx-auto">
          Thank you for choosing AURA Store. Your purchase has been securely processed. An order confirmation with tracking details has been sent.
        </p>

        {/* Receipt specs */}
        <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 text-left shadow-sm">
          <h3 className="font-semibold text-slate-950 font-display text-sm border-b border-slate-100 pb-3">Receipt Summary</h3>
          <div className="mt-4 space-y-2.5 text-xs text-slate-600 font-mono">
            <div className="flex justify-between">
              <span>Order Reference:</span>
              <span className="font-bold text-slate-900">{createdOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span>Date:</span>
              <span>{new Date(createdOrder.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
            </div>
            <div className="flex justify-between">
              <span>Ship To:</span>
              <span className="text-slate-900 font-sans font-medium">{createdOrder.shippingAddress.name}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5 text-sm font-sans font-bold">
              <span className="text-slate-900">Total Charged:</span>
              <span className="text-slate-950">${createdOrder.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onViewOrders}
            className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-sm transition-all"
          >
            Track Order Status
          </button>
          <button
            onClick={onBackToShop}
            className="w-full sm:w-auto px-6 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm transition-all"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back Button */}
      <button
        onClick={onBackToShop}
        className="flex items-center space-x-1 text-sm font-medium text-slate-500 hover:text-slate-900 mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Store</span>
      </button>

      <h1 className="font-display font-bold text-3xl text-slate-900 mb-8 tracking-tight">Checkout</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Forms Section */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-8">
          {/* Shipping Address Container */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2 mb-6">
              <Truck className="w-5 h-5 text-indigo-500" />
              <span>1. Shipping Information</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={address.name}
                  onChange={handleInputChange}
                  placeholder="Jane Doe"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-400 focus:outline-none bg-slate-50/50"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Street Address</label>
                <input
                  type="text"
                  name="street"
                  required
                  value={address.street}
                  onChange={handleInputChange}
                  placeholder="123 Aura Blvd, Suite 4B"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-400 focus:outline-none bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">City</label>
                <input
                  type="text"
                  name="city"
                  required
                  value={address.city}
                  onChange={handleInputChange}
                  placeholder="San Francisco"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-400 focus:outline-none bg-slate-50/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">State</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={address.state}
                    onChange={handleInputChange}
                    placeholder="CA"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-400 focus:outline-none bg-slate-50/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">ZIP Code</label>
                  <input
                    type="text"
                    name="zip"
                    required
                    value={address.zip}
                    onChange={handleInputChange}
                    placeholder="94103"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-400 focus:outline-none bg-slate-50/50"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method Container */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2 mb-6">
              <CreditCard className="w-5 h-5 text-emerald-500" />
              <span>2. Secure Payment</span>
            </h2>

            <div className="flex gap-3 mb-6">
              <button
                type="button"
                onClick={() => setPaymentMethod('Credit Card')}
                className={`flex-1 py-3 border rounded-xl flex flex-col items-center justify-center gap-1.5 text-xs font-semibold transition-all ${
                  paymentMethod === 'Credit Card'
                    ? 'border-slate-900 bg-slate-50 text-slate-950'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Credit Card</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('PayPal')}
                className={`flex-1 py-3 border rounded-xl flex flex-col items-center justify-center gap-1.5 text-xs font-semibold transition-all ${
                  paymentMethod === 'PayPal'
                    ? 'border-slate-900 bg-slate-50 text-slate-950'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <span className="font-bold italic text-indigo-700">PayPal</span>
              </button>
            </div>

            {paymentMethod === 'Credit Card' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Name on Card</label>
                  <input
                    type="text"
                    required={paymentMethod === 'Credit Card'}
                    value={cardName}
                    onChange={e => setCardName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-400 focus:outline-none bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Card Number</label>
                  <input
                    type="text"
                    required={paymentMethod === 'Credit Card'}
                    value={cardNumber}
                    onChange={e => setCardNumber(e.target.value)}
                    placeholder="•••• •••• •••• ••••"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-400 focus:outline-none bg-slate-50/50 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Expiration Date</label>
                    <input
                      type="text"
                      required={paymentMethod === 'Credit Card'}
                      value={cardExpiry}
                      onChange={e => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-400 focus:outline-none bg-slate-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">CVV Security Code</label>
                    <input
                      type="password"
                      required={paymentMethod === 'Credit Card'}
                      maxLength={4}
                      value={cardCvv}
                      onChange={e => setCardCvv(e.target.value)}
                      placeholder="•••"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-400 focus:outline-none bg-slate-50/50 font-mono"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600 leading-relaxed text-center">
                Proceeding with PayPal redirects you to a secure window. Complete your payment authentication to finish authorization.
              </div>
            )}
          </div>
        </form>

        {/* Order Review Sidebar */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-24">
          <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
            <ShoppingCart className="w-5 h-5 text-slate-800" />
            <span>Order Summary</span>
          </h2>

          <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto mb-6">
            {cartItemsDetailed.map((item) => (
              <div key={item.productId} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-3">
                  <img
                    src={item.product!.image}
                    alt={item.product!.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-lg object-cover bg-slate-50"
                  />
                  <div>
                    <h4 className="font-semibold text-slate-900 line-clamp-1">{item.product!.name}</h4>
                    <span className="text-slate-500 font-mono">Qty: {item.quantity}</span>
                  </div>
                </div>
                <span className="font-bold text-slate-900">${(item.product!.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 text-xs text-slate-600 border-t border-slate-100 pt-5 mb-5">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping Fee</span>
              <span className="font-semibold text-slate-900">{shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-950 font-display border-t border-slate-200 pt-3">
              <span>Total charged</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isSubmitting || cart.length === 0}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 text-white disabled:text-slate-400 rounded-2xl text-sm font-semibold shadow-md transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing Transaction Securely...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Authorize & Pay ${total.toFixed(2)}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
