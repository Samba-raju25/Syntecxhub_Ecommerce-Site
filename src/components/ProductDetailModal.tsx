import React, { useState } from 'react';
import { X, Star, ShoppingBag, Plus, Minus, Check, ShieldCheck, Truck, RefreshCcw } from 'lucide-react';
import { Product } from '../types';
import { useCart } from './CartContext';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const handleIncrement = () => {
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleAddToCart = () => {
    addToCart(product.id, quantity);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
    }, 2000);
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col md:flex-row">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/80 backdrop-blur-sm border border-slate-200 text-slate-500 hover:text-slate-900 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Image Stage */}
        <div className="md:w-1/2 bg-slate-50 relative flex items-center justify-center">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-64 md:h-full object-cover"
          />
          <span className="absolute top-4 left-4 px-3 py-1 bg-slate-900 text-white rounded-full text-xs font-semibold uppercase tracking-wider font-mono">
            {product.category}
          </span>
        </div>

        {/* Product Details Section */}
        <div className="md:w-1/2 p-6 sm:p-8 overflow-y-auto max-h-[50vh] md:max-h-[90vh] flex flex-col justify-between">
          <div>
            {/* Header / Title */}
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 leading-tight">
                {product.name}
              </h2>
              <div className="flex items-center space-x-3 mt-2.5">
                <div className="flex items-center space-x-1 text-amber-500">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-sm font-bold text-slate-800">{product.rating.toFixed(1)}</span>
                </div>
                <span className="text-slate-300">|</span>
                <span className="text-xs text-slate-500 font-semibold">{product.reviewsCount} Verified Reviews</span>
              </div>
            </div>

            {/* Price section */}
            <div className="mt-5 p-4 bg-slate-50 rounded-2xl flex items-center justify-between border border-slate-100">
              <span className="text-sm font-medium text-slate-500">Price</span>
              <span className="text-2xl font-bold text-slate-900">${product.price}</span>
            </div>

            {/* Description */}
            <div className="mt-5">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Overview</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Specifications Details */}
            <div className="mt-6 space-y-3.5 border-t border-slate-100 pt-5">
              <div className="flex items-center space-x-3 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span><strong>Warranty:</strong> 2-year Aura Store brand warranty</span>
              </div>
              <div className="flex items-center space-x-3 text-xs text-slate-600">
                <Truck className="w-4 h-4 text-blue-500 flex-shrink-0" />
                <span><strong>Fast Delivery:</strong> Free shipping across USA within 2 business days</span>
              </div>
              <div className="flex items-center space-x-3 text-xs text-slate-600">
                <RefreshCcw className="w-4 h-4 text-purple-500 flex-shrink-0" />
                <span><strong>Returns:</strong> 30-day hassle-free full refund window</span>
              </div>
            </div>
          </div>

          {/* Add To Cart Controls */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Quantity</span>
              {isOutOfStock ? (
                <span className="text-xs text-red-600 font-semibold bg-red-50 px-2 py-0.5 rounded-md">Out of Stock</span>
              ) : (
                <span className="text-xs text-slate-500">Available Stock: {product.stock} units</span>
              )}
            </div>

            <div className="flex space-x-3">
              {/* Quantity Changer */}
              {!isOutOfStock && (
                <div className="flex items-center border border-slate-200 bg-slate-50/50 rounded-2xl px-2 py-1">
                  <button
                    onClick={handleDecrement}
                    disabled={quantity <= 1}
                    className="p-1.5 rounded-xl hover:bg-white text-slate-500 hover:text-slate-900 disabled:opacity-40 transition-all"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-slate-900 font-mono">
                    {quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    disabled={quantity >= product.stock}
                    className="p-1.5 rounded-xl hover:bg-white text-slate-500 hover:text-slate-900 disabled:opacity-40 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Add Button */}
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock || added}
                className={`flex-grow flex items-center justify-center space-x-2 py-3.5 px-6 rounded-2xl text-sm font-semibold shadow-sm transition-all duration-200 ${
                  isOutOfStock
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                    : added
                    ? 'bg-emerald-600 text-white shadow shadow-emerald-200'
                    : 'bg-slate-900 hover:bg-slate-800 text-white hover:shadow-lg hover:shadow-slate-200'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added Successfully!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add {quantity} to Shopping Bag</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
