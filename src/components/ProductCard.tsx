import React from 'react';
import { Star, ShoppingCart, Info, AlertCircle } from 'lucide-react';
import { Product } from '../types';
import { useCart } from './CartContext';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { addToCart } = useCart();
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl hover:shadow-slate-200/50 hover:border-slate-200/80 transition-all duration-300 flex flex-col h-full">
      {/* Product Image Stage */}
      <div className="relative aspect-[4/5] w-full bg-slate-50 overflow-hidden cursor-pointer flex items-center justify-center p-4" onClick={() => onQuickView(product)}>
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center rounded-lg group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        {/* Category Badge */}
        <span className="absolute top-4 left-4 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-slate-900 text-white rounded">
          {product.category}
        </span>
        
        {/* Rating overlay */}
        <div className="absolute bottom-4 left-4 flex items-center space-x-1 px-2 py-0.5 rounded bg-slate-900/80 backdrop-blur-sm text-amber-400 text-[10px] font-semibold">
          <Star className="w-3 h-3 fill-current" />
          <span className="text-white">{product.rating.toFixed(1)}</span>
        </div>
      </div>

      {/* Body specifications */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex-grow">
          <h3 
            className="font-display font-bold text-sm text-slate-900 group-hover:text-blue-600 line-clamp-1 cursor-pointer transition-colors"
            onClick={() => onQuickView(product)}
          >
            {product.name}
          </h3>
          <p className="mt-1 text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Stock status indicator */}
        <div className="mt-3.5 flex items-center text-xs">
          {isOutOfStock ? (
            <span className="inline-flex items-center space-x-1 text-red-600 font-semibold bg-red-50 px-2 py-0.5 rounded-md">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Out of Stock</span>
            </span>
          ) : isLowStock ? (
            <span className="inline-flex items-center space-x-1 text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-md">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Only {product.stock} left</span>
            </span>
          ) : (
            <span className="text-slate-400 text-[11px] font-medium font-mono">
              Qty Available: {product.stock}
            </span>
          )}
        </div>

        {/* Footer actions */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Price</span>
            <span className="text-base font-mono font-bold text-slate-900">${product.price}</span>
          </div>

          <div className="flex space-x-1.5">
            <button
              onClick={() => onQuickView(product)}
              className="p-2 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-xl transition-all"
              title="View Details"
            >
              <Info className="w-4 h-4 text-slate-500" />
            </button>
            <button
              onClick={() => addToCart(product.id, 1)}
              disabled={isOutOfStock}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all ${
                isOutOfStock
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                  : 'bg-slate-900 hover:bg-slate-800 text-white hover:shadow'
              }`}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
