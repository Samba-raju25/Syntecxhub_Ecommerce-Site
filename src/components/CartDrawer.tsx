import React from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Truck } from 'lucide-react';
import { useCart } from './CartContext';
import { Product } from '../types';

interface CartDrawerProps {
  products: Product[];
  isOpen: boolean;
  onClose: () => void;
  onCheckoutClick: () => void;
  onAuthClick: () => void;
  isAuthenticated: boolean;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  products,
  isOpen,
  onClose,
  onCheckoutClick,
  onAuthClick,
  isAuthenticated
}) => {
  const { cart, removeFromCart, updateQuantity, getCartTotal } = useCart();

  if (!isOpen) return null;

  const subtotal = getCartTotal(products);
  const freeShippingThreshold = 150;
  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 15;
  const total = subtotal + shippingFee;

  const cartItemsDetailed = cart.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    return {
      ...item,
      product
    };
  }).filter(item => item.product !== undefined);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Dark backdrop */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full border-l border-slate-100">
          
          {/* Drawer Header */}
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-slate-50 text-slate-800 rounded-lg">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 font-display">Shopping Bag</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-955 hover:bg-slate-50 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {cartItemsDetailed.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-display font-semibold text-slate-950 text-base">Your bag is empty</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-normal">
                  Add premium items to your collection to begin crafting your personalized checkout experience.
                </p>
                <button
                  onClick={onClose}
                  className="mt-5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Shipping goal meter */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-start space-x-3 text-xs text-slate-700">
                  <Truck className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                  <div>
                    {subtotal >= freeShippingThreshold ? (
                      <span className="font-semibold text-emerald-600">Congratulations! You qualified for Free Shipping.</span>
                    ) : (
                      <span>
                        Add <strong className="text-slate-900">${(freeShippingThreshold - subtotal).toFixed(2)}</strong> more to get <strong>Free Standard Shipping</strong>!
                      </span>
                    )}
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div 
                        className="bg-slate-900 h-full rounded-full transition-all duration-300" 
                        style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* List items */}
                <div className="divide-y divide-slate-100">
                  {cartItemsDetailed.map((item) => {
                    const prod = item.product!;
                    return (
                      <div key={item.productId} className="py-4 flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 rounded-xl object-cover bg-slate-50"
                          />
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900 line-clamp-1">{prod.name}</h4>
                            <p className="text-xs text-slate-500 capitalize">{prod.category}</p>
                            <span className="text-sm font-bold text-slate-900 block mt-1">${prod.price}</span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end space-y-2">
                          <button
                            onClick={() => removeFromCart(item.productId)}
                            className="p-1 text-slate-400 hover:text-red-500 rounded-md transition-colors"
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          
                          {/* Quantity selector */}
                          <div className="flex items-center border border-slate-200 bg-slate-50 rounded-lg p-0.5">
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              className="p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-white disabled:opacity-40 transition-all"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-bold text-slate-900 font-mono">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              disabled={item.quantity >= prod.stock}
                              className="p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-white disabled:opacity-40 transition-all"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer calculations */}
          {cartItemsDetailed.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-6 space-y-4">
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Shipping</span>
                  <span className="font-semibold text-slate-900">
                    {shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base text-slate-955 font-bold font-display">
                  <span>Total Amount</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="pt-2">
                {isAuthenticated ? (
                  <button
                    onClick={() => {
                      onClose();
                      onCheckoutClick();
                    }}
                    className="w-full flex items-center justify-center space-x-2 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-sm font-semibold shadow-md hover:shadow-lg transition-all"
                  >
                    <span>Proceed to Secure Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="text-center space-y-2">
                    <button
                      onClick={() => {
                        onClose();
                        onAuthClick();
                      }}
                      className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-sm font-semibold shadow-md transition-all"
                    >
                      Log In to Checkout
                    </button>
                    <p className="text-[10px] text-slate-400">
                      An Aura Store membership is required to checkout and track fulfillment.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
