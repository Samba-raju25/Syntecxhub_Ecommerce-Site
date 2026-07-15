import React, { useState, useEffect } from 'react';
import { Package, Search, ChevronRight, Calendar, MapPin, CreditCard, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from './AuthContext';
import { Order } from '../types';

interface OrdersHistoryProps {
  onBackToShop: () => void;
  orderTrigger: number; // Trigger reload when orders count changes
}

export const OrdersHistory: React.FC<OrdersHistoryProps> = ({ onBackToShop, orderTrigger }) => {
  const { getAuthHeaders } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    fetch('/api/orders', {
      headers: getAuthHeaders()
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch orders.');
        return res.json();
      })
      .then((data) => {
        setOrders(data);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [orderTrigger]);

  const filteredOrders = orders.filter((order) =>
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.items.some(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'processing':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'shipped':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'cancelled':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back Button */}
      <button
        onClick={onBackToShop}
        className="flex items-center space-x-1 text-sm font-medium text-slate-500 hover:text-slate-900 mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Store</span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-slate-900 tracking-tight">Your Order History</h1>
          <p className="text-slate-500 text-sm mt-1">Track shipping, delivery status, and historical purchase invoices.</p>
        </div>

        {/* Search Bar */}
        {orders.length > 0 && (
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Order ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-slate-400 bg-white"
            />
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold mb-6">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-slate-600 animate-spin" />
          <p className="text-slate-500 text-xs mt-3">Loading order tracking records...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200/80 rounded-3xl p-8">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-4">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="font-display font-semibold text-slate-950 text-base">No Orders Yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto leading-normal">
            You haven't placed any purchases. Browse our collections and build your dream workspace today!
          </p>
          <button
            onClick={onBackToShop}
            className="mt-6 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
          >
            Start Browsing
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-xs">
          No orders match your search keyword.
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => (
            <div key={order.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:border-slate-300 transition-all">
              {/* Card Header info */}
              <div className="bg-slate-50 border-b border-slate-100 p-4 sm:p-5 flex flex-wrap gap-4 items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Order ID</span>
                    <span className="text-sm font-bold text-slate-950 block">{order.id}</span>
                  </div>
                  <div className="border-l border-slate-200 pl-4">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Placed on</span>
                    <span className="text-sm text-slate-700 flex items-center gap-1.5 block">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Total paid</span>
                    <span className="text-sm font-bold text-slate-950 block">${order.total.toFixed(2)}</span>
                  </div>
                  {/* Status Badges */}
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(order.status)} capitalize`}>
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Order content detail */}
              <div className="p-4 sm:p-5">
                {/* Items loop */}
                <div className="divide-y divide-slate-100">
                  {order.items.map((item, idx) => (
                    <div key={`${order.id}-${item.productId}-${idx}`} className="py-3.5 flex items-center justify-between text-xs sm:text-sm">
                      <div className="flex items-center space-x-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-lg object-cover bg-slate-50 border border-slate-100 flex-shrink-0"
                        />
                        <div>
                          <h4 className="font-semibold text-slate-900 line-clamp-1">{item.name}</h4>
                          <span className="text-slate-500 font-mono text-[11px] mt-0.5 block">Quantity: {item.quantity}</span>
                        </div>
                      </div>
                      <span className="font-bold text-slate-950">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Shipping & Billing details foldout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4 mt-4 text-xs text-slate-600">
                  <div>
                    <h5 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>Shipping Address</span>
                    </h5>
                    <p className="leading-relaxed">
                      {order.shippingAddress.name}<br />
                      {order.shippingAddress.street}<br />
                      {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}, {order.shippingAddress.country}
                    </p>
                  </div>
                  <div>
                    <h5 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                      <span>Payment Summary</span>
                    </h5>
                    <p className="leading-relaxed">
                      Method: <strong className="text-slate-800">{order.paymentMethod}</strong><br />
                      Secure authorization verification complete.<br />
                      Total charged to account: <strong className="text-slate-900">${order.total.toFixed(2)}</strong>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
