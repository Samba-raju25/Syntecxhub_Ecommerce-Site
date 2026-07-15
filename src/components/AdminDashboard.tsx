import React, { useState, useEffect } from 'react';
import { 
  DollarSign, ShoppingCart, Users, Package, Settings, TrendingUp, 
  Plus, Edit, Trash2, Check, RefreshCw, Loader2, AlertCircle, Image 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, 
  CartesianGrid, PieChart, Pie, Cell, BarChart, Bar 
} from 'recharts';
import { useAuth } from './AuthContext';
import { Product, Order, DashboardStats } from '../types';

interface AdminDashboardProps {
  products: Product[];
  onRefreshProducts: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ products, onRefreshProducts }) => {
  const { getAuthHeaders } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active sub-tab inside admin panel: 'overview' | 'products' | 'orders'
  const [adminTab, setAdminTab] = useState<'overview' | 'products' | 'orders'>('overview');

  // Product modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    image: '',
    stock: ''
  });

  useEffect(() => {
    fetchStats();
  }, [products]);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/stats', {
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to retrieve admin analytics.');
      const data = await response.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update order status');
      }

      // Refresh stats and orders
      fetchStats();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this product? This action is irreversible.')) {
      return;
    }

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete product');
      }

      onRefreshProducts();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleOpenAddProduct = () => {
    setModalMode('add');
    setSelectedProduct(null);
    setProductForm({
      name: '',
      description: '',
      price: '',
      category: 'Audio',
      image: '',
      stock: '10'
    });
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setModalMode('edit');
    setSelectedProduct(prod);
    setProductForm({
      name: prod.name,
      description: prod.description,
      price: String(prod.price),
      category: prod.category,
      image: prod.image,
      stock: String(prod.stock)
    });
    setIsProductModalOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      name: productForm.name,
      description: productForm.description,
      price: Number(productForm.price),
      category: productForm.category,
      image: productForm.image,
      stock: Number(productForm.stock)
    };

    const url = modalMode === 'add' ? '/api/products' : `/api/products/${selectedProduct?.id}`;
    const method = modalMode === 'add' ? 'POST' : 'PUT';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to save product details');
      }

      setIsProductModalOpen(false);
      onRefreshProducts();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Pie Chart Colors
  const CHART_COLORS = ['#334155', '#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899'];

  if (isLoading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-slate-500 text-xs mt-3">Loading enterprise admin dashboard statistics...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-slate-900 tracking-tight flex items-center gap-2">
            <Settings className="w-8 h-8 text-indigo-600" />
            <span>Store Command Center</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">Supervise inventory, fulfillment logistics, and revenue sales analytics.</p>
        </div>

        {/* Refresh button */}
        <button
          onClick={() => { fetchStats(); onRefreshProducts(); }}
          className="self-start md:self-auto flex items-center space-x-1.5 px-4 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-xl text-xs font-semibold shadow-sm transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold mb-8 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 mb-8 space-x-1 overflow-x-auto">
        <button
          onClick={() => setAdminTab('overview')}
          className={`pb-3 px-4 text-sm font-semibold transition-all border-b-2 whitespace-nowrap ${
            adminTab === 'overview'
              ? 'border-slate-900 text-slate-950'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Operational Analytics
        </button>
        <button
          onClick={() => setAdminTab('products')}
          className={`pb-3 px-4 text-sm font-semibold transition-all border-b-2 whitespace-nowrap ${
            adminTab === 'products'
              ? 'border-slate-900 text-slate-950'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Inventory Manager ({products.length})
        </button>
        <button
          onClick={() => setAdminTab('orders')}
          className={`pb-3 px-4 text-sm font-semibold transition-all border-b-2 whitespace-nowrap ${
            adminTab === 'orders'
              ? 'border-slate-900 text-slate-950'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Fulfillment Orders ({stats?.totalOrders || 0})
        </button>
      </div>

      {/* OVERVIEW CONTENT */}
      {adminTab === 'overview' && stats && (
        <div className="space-y-8 animate-fade-in">
          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* KPI Card 1 */}
            <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Gross Revenue</span>
                <span className="text-2xl font-bold text-slate-900 block mt-1">${stats.totalRevenue.toLocaleString()}</span>
                <span className="text-emerald-600 text-[10px] font-semibold flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>+14.2% Monthly climb</span>
                </span>
              </div>
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>

            {/* KPI Card 2 */}
            <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Orders Placed</span>
                <span className="text-2xl font-bold text-slate-900 block mt-1">{stats.totalOrders}</span>
                <span className="text-slate-500 text-[10px] block mt-1.5">Fulfillment pipeline active</span>
              </div>
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                <ShoppingCart className="w-6 h-6" />
              </div>
            </div>

            {/* KPI Card 3 */}
            <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Customer Registry</span>
                <span className="text-2xl font-bold text-slate-900 block mt-1">{stats.totalCustomers}</span>
                <span className="text-slate-500 text-[10px] block mt-1.5">Members registered with JWT</span>
              </div>
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
            </div>

            {/* KPI Card 4 */}
            <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Active Products</span>
                <span className="text-2xl font-bold text-slate-900 block mt-1">{stats.totalProducts}</span>
                <span className="text-slate-500 text-[10px] block mt-1.5">Unique inventory items live</span>
              </div>
              <div className="w-12 h-12 bg-slate-50 text-slate-800 rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Daily Sales Chart (Area Chart) */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm lg:col-span-8">
              <h3 className="font-display font-bold text-base text-slate-950 mb-6">Daily Gross Transactions</h3>
              <div className="h-80 w-full text-xs font-sans">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.salesHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                      formatter={(val: any) => [`$${val}`, 'Revenue']}
                    />
                    <Area type="monotone" dataKey="amount" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Sales Chart (Pie Chart) */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm lg:col-span-4">
              <h3 className="font-display font-bold text-base text-slate-950 mb-6">Sales by Department</h3>
              {stats.categorySales.length === 0 ? (
                <div className="h-80 flex items-center justify-center text-xs text-slate-400">
                  Waiting for orders to compile categories.
                </div>
              ) : (
                <div className="h-80 w-full flex flex-col justify-between">
                  <div className="h-56 w-full text-xs">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.categorySales}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {stats.categorySales.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val: any) => [`$${val}`, 'Gross Revenue']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {/* Legends */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-600">
                    {stats.categorySales.map((entry, index) => (
                      <div key={entry.name} className="flex items-center space-x-1.5">
                        <span 
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
                          style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} 
                        />
                        <span className="truncate">{entry.name} (${entry.value})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Grid: Recent Orders & Top Selling Products */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Top Selling Products */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="font-display font-bold text-base text-slate-950 mb-4">Top Performing Products</h3>
              {stats.topProducts.length === 0 ? (
                <p className="text-slate-400 text-xs py-8 text-center">No inventory checkout history logged.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {stats.topProducts.map((prod, index) => (
                    <div key={prod.name} className="py-3.5 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="w-5 h-5 bg-slate-100 text-slate-700 font-bold rounded flex items-center justify-center font-mono text-xs">
                          {index + 1}
                        </span>
                        <span className="font-semibold text-slate-900 truncate max-w-[180px] sm:max-w-[280px]">{prod.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-900 block">${prod.revenue.toLocaleString()}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{prod.sales} Units checked out</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Operational Pipeline Feed (Recent Orders) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="font-display font-bold text-base text-slate-950 mb-4 font-display">Operational Log (Recent Orders)</h3>
              {stats.recentOrders.length === 0 ? (
                <p className="text-slate-400 text-xs py-8 text-center">No operational orders logged.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {stats.recentOrders.map((order) => (
                    <div key={order.id} className="py-3.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900">{order.id}</span>
                        <span className="text-[10px] text-slate-400 block font-mono">{order.userName} ({order.userEmail})</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-950 block">${order.total.toFixed(2)}</span>
                        <span className="text-[10px] text-indigo-600 uppercase font-bold tracking-wider">{order.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS MANAGER CONTENT */}
      {adminTab === 'products' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden animate-fade-in">
          {/* Table Header Controls */}
          <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="font-display font-bold text-lg text-slate-950">Store Inventory</h3>
            <button
              onClick={handleOpenAddProduct}
              className="flex items-center space-x-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Provision New Product</span>
            </button>
          </div>

          {/* Table list */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
                  <th className="px-6 py-4">Item Details</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3.5">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover bg-slate-50 border border-slate-100"
                        />
                        <div>
                          <h4 className="font-semibold text-slate-900 leading-tight">{prod.name}</h4>
                          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{prod.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{prod.category}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">${prod.price}</td>
                    <td className="px-6 py-4">
                      <span className={`font-semibold ${prod.stock <= 0 ? 'text-red-600' : prod.stock <= 5 ? 'text-amber-600' : 'text-slate-700'}`}>
                        {prod.stock <= 0 ? 'Out of Stock' : `${prod.stock} Units`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex space-x-1.5">
                        <button
                          onClick={() => handleOpenEditProduct(prod)}
                          className="p-1.5 border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-900 rounded-lg transition-colors"
                          title="Edit Details"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="p-1.5 border border-slate-200 hover:border-red-200 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-all"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS MANAGER CONTENT */}
      {adminTab === 'orders' && stats && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden animate-fade-in">
          <div className="px-6 py-5 border-b border-slate-100">
            <h3 className="font-display font-bold text-lg text-slate-950">Fulfillment Pipeline</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
                  <th className="px-6 py-4">Order Reference</th>
                  <th className="px-6 py-4">User Info</th>
                  <th className="px-6 py-4">Invoice Total</th>
                  <th className="px-6 py-4">Date Placed</th>
                  <th className="px-6 py-4">Logistics Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-950 block">{order.id}</span>
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{order.items.length} Items purchased</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-900 block leading-tight">{order.userName}</span>
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{order.userEmail}</span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-950">${order.total.toFixed(2)}</td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      {/* Status Dropdown selector */}
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as Order['status'])}
                        className={`px-3 py-1.5 border rounded-xl text-xs font-semibold focus:outline-none transition-all capitalize cursor-pointer ${
                          order.status === 'pending'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : order.status === 'processing'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : order.status === 'shipped'
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : order.status === 'delivered'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD/EDIT PRODUCT DIALOG MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-100 w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-display font-bold text-lg text-slate-900">
                {modalMode === 'add' ? 'Provision New Product' : 'Modify Product Details'}
              </h3>
              <button 
                onClick={() => setIsProductModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Product Name</label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g., Wireless Audio Pods"
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Category</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
                  >
                    <option value="Audio">Audio</option>
                    <option value="Keyboards">Keyboards</option>
                    <option value="Wearables">Wearables</option>
                    <option value="Smart Home">Smart Home</option>
                    <option value="Displays">Displays</option>
                    <option value="Travel">Travel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Price ($ USD)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    placeholder="e.g., 199"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-400 bg-slate-50/50 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Stock Units</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    placeholder="e.g., 25"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-400 bg-slate-50/50 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Product Image URL</label>
                  <input
                    type="url"
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    placeholder="Unsplash / external link"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Description</label>
                <textarea
                  required
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Provide precise details and specs..."
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-400 bg-slate-50/50 leading-relaxed"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end space-x-3.5">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
                >
                  Save Product Information
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
