import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, SlidersHorizontal, ArrowUpDown, ChevronDown, Check, 
  HelpCircle, Eye, ShoppingCart, Sparkles, AlertCircle, ShoppingBag
} from 'lucide-react';
import { AuthProvider, useAuth } from './components/AuthContext';
import { CartProvider, useCart } from './components/CartContext';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutSection } from './components/CheckoutSection';
import { OrdersHistory } from './components/OrdersHistory';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { Product } from './types';

function MainStoreApp() {
  const { user } = useAuth();
  const { cart } = useCart();

  // State managers
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Sorting state
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortOption, setSortOption] = useState('default');
  const [maxPrice, setMaxPrice] = useState(1500);

  // Page Routing & Overlay State
  const [currentTab, setCurrentTab] = useState('shop'); // 'shop' | 'admin'
  const [view, setView] = useState<'listings' | 'checkout' | 'orders'>('listings'); // customer inner views
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [orderTrigger, setOrderTrigger] = useState(0); // Trigger order list reload

  // Category list loaded dynamically from products
  const [categories, setCategories] = useState<string[]>(['All']);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/products');
      if (!response.ok) throw new Error('Failed to retrieve inventory.');
      const data = await response.json();
      setProducts(data);

      // Build unique categories
      const cats = ['All', ...new Set(data.map((p: Product) => p.category))] as string[];
      setCategories(cats);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter & Sort Logic
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase()) ||
                          product.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || product.category === categoryFilter;
    const matchesPrice = product.price <= maxPrice;
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOption === 'price-low') return a.price - b.price;
    if (sortOption === 'price-high') return b.price - a.price;
    if (sortOption === 'rating') return b.rating - a.rating;
    return 0; // Default sorting (creation order or unaltered)
  });

  // Handle successful order creation
  const handleOrderSuccess = () => {
    setOrderTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <div>
        {/* Header Navigation */}
        <Header
          currentTab={currentTab}
          setCurrentTab={(tab) => {
            setCurrentTab(tab);
            if (tab === 'shop') setView('listings');
          }}
          onCartClick={() => setIsCartOpen(true)}
          onAuthClick={() => setIsAuthOpen(true)}
          onOrdersClick={() => {
            setView('orders');
            setCurrentTab('shop');
          }}
        />

        {/* ADMIN COMMAND CENTER CONTAINER */}
        {currentTab === 'admin' && user?.role === 'admin' ? (
          <AdminDashboard products={products} onRefreshProducts={fetchProducts} />
        ) : (
          /* CUSTOMER INTERFACES */
          <main>
            {/* 1. ORDER HISTORY VIEW */}
            {view === 'orders' && (
              <OrdersHistory 
                onBackToShop={() => setView('listings')} 
                orderTrigger={orderTrigger} 
              />
            )}

            {/* 2. CHECKOUT WORKSPACE VIEW */}
            {view === 'checkout' && (
              <CheckoutSection
                products={products}
                onBackToShop={() => setView('listings')}
                onViewOrders={() => setView('orders')}
                onOrderSuccess={handleOrderSuccess}
              />
            )}

            {/* 3. PRIMARY SHOP VIEW */}
            {view === 'listings' && (
              <div className="flex-grow flex flex-col lg:flex-row max-w-7xl mx-auto w-full lg:px-8">
                {/* GEOMETRIC SIDEBAR (Desktop) */}
                <aside className="hidden lg:flex w-72 bg-white border-r border-slate-200 p-8 flex-col space-y-10 shrink-0 min-h-[calc(100vh-4rem)]">
                  {/* Category Lists */}
                  <section>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 font-mono">Categories</h3>
                    <ul className="space-y-3 text-sm font-medium">
                      {categories.map((cat) => {
                        const count = cat === 'All' ? products.length : products.filter(p => p.category === cat).length;
                        const paddedCount = count < 10 ? `0${count}` : `${count}`;
                        return (
                          <li key={cat}>
                            <button
                              onClick={() => setCategoryFilter(cat)}
                              className={`flex w-full justify-between items-center transition-colors text-left ${
                                categoryFilter === cat
                                  ? 'text-blue-600 font-bold'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              <span>{cat}</span>
                              <span className={categoryFilter === cat ? 'text-blue-400 font-bold' : 'text-slate-300'}>
                                {paddedCount}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </section>

                  {/* Filters / Price range slider */}
                  <section>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 font-mono">Filters</h3>
                    <div className="space-y-4">
                      <div className="flex flex-col space-y-2">
                        <span className="text-xs font-semibold text-slate-700">Price Limit: <span className="font-mono text-slate-950 font-bold">${maxPrice}</span></span>
                        <input
                          type="range"
                          min="10"
                          max="1500"
                          step="10"
                          value={maxPrice}
                          onChange={(e) => setMaxPrice(Number(e.target.value))}
                          className="w-full h-1 bg-slate-200 accent-slate-900 rounded-full appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] font-mono text-slate-400">
                          <span>$10</span>
                          <span>$1500</span>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Logged in state inside sidebar */}
                  <div className="pt-4 border-t border-slate-100 mt-auto">
                    {user ? (
                      <div className="bg-slate-900 text-white p-6 rounded-2xl">
                        <p className="text-[10px] font-medium opacity-60 mb-2 uppercase tracking-wider font-mono">Logged in as</p>
                        <p className="text-sm font-bold truncate">{user.name}</p>
                        <p className="text-[10px] opacity-40 font-mono capitalize">{user.role} Access</p>
                      </div>
                    ) : (
                      <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl">
                        <p className="text-xs font-bold text-slate-800">MONOGRAPH Account</p>
                        <p className="text-[11px] text-slate-500 mt-1 mb-3.5 leading-relaxed">Log in to track orders, manage selections, and checkout seamlessly.</p>
                        <button
                          onClick={() => setIsAuthOpen(true)}
                          className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-all"
                        >
                          Access Account
                        </button>
                      </div>
                    )}
                  </div>
                </aside>

                {/* PRIMARY GRID WORKSPACE */}
                <div className="flex-1 p-6 sm:p-8 flex flex-col space-y-8 overflow-hidden">
                  {/* PROMOTIONAL FEATURED BANNER */}
                  <header className="relative h-60 rounded-3xl overflow-hidden bg-slate-200 flex shrink-0">
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 to-transparent z-10" />
                    
                    <div className="relative z-20 flex flex-col justify-center px-8 sm:px-12 text-white max-w-md">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-2 font-mono">Featured Release</span>
                      <h2 className="text-2xl sm:text-4xl font-bold leading-tight mb-3 tracking-tight">The Kanso Collection</h2>
                      <p className="text-xs sm:text-sm opacity-80 mb-5 leading-relaxed">
                        Exploration of form, shadow, and essential geometry for the modern workspace setup.
                      </p>
                      <button
                        onClick={() => {
                          setCategoryFilter('Lighting');
                          setMaxPrice(1500);
                          setSearch('');
                        }}
                        className="w-fit bg-white hover:bg-slate-50 text-slate-900 px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all"
                      >
                        Shop Collection
                      </button>
                    </div>

                    <div className="flex-1 flex justify-end items-center relative overflow-hidden">
                      <div className="w-64 h-64 bg-slate-300 rounded-full -mr-12 border-[20px] border-white/10 opacity-35 mix-blend-overlay" />
                    </div>
                  </header>

                  {/* Listings header & search controllers */}
                  <section className="flex flex-col space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
                      <h3 className="text-xl font-bold text-slate-900 tracking-tight">Latest Arrivals</h3>
                      
                      {/* Search & Sort combo */}
                      <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto sm:items-center">
                        {/* Search input */}
                        <div className="relative w-full sm:w-64">
                          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-slate-400 bg-white"
                          />
                        </div>

                        {/* Sort selector */}
                        <div className="flex items-center space-x-1.5 w-full sm:w-auto">
                          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <select
                            value={sortOption}
                            onChange={(e) => setSortOption(e.target.value)}
                            className="w-full sm:w-40 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none bg-white cursor-pointer"
                          >
                            <option value="default">Default Relevance</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="rating">Top Rated</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Responsive Category Selector for Mobile/Tablets */}
                    <div className="lg:hidden flex items-center space-x-1.5 overflow-x-auto pb-2 scrollbar-none">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 mr-1 flex-shrink-0" />
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setCategoryFilter(cat)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                            categoryFilter === cat
                              ? 'bg-slate-900 text-white'
                              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Products Grid list */}
                  {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-24">
                      <div className="w-8 h-8 border-4 border-slate-900 border-t-transparent rounded-full animate-spin" />
                      <p className="text-slate-500 text-xs mt-3">Curating Monograph collections...</p>
                    </div>
                  ) : error ? (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold text-center max-w-md mx-auto">
                      <AlertCircle className="w-5 h-5 mx-auto mb-2 text-red-500" />
                      <p>Error listing items: {error}</p>
                    </div>
                  ) : sortedProducts.length === 0 ? (
                    <div className="text-center py-20 bg-white border border-slate-200/60 rounded-3xl">
                      <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                      <h3 className="font-display font-bold text-slate-950 text-base">No products match your filters</h3>
                      <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                        Try clearing search, adjusting maximum price limit, or choosing another category filter.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                      {sortedProducts.map((prod) => (
                        <ProductCard
                          key={prod.id}
                          product={prod}
                          onQuickView={(p) => setQuickViewProduct(p)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </main>
        )}
      </div>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-10 text-center text-slate-400 mt-16 text-xs font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-display font-extrabold text-slate-800 tracking-tighter mb-2 text-base">
            MONOGRAPH
          </p>
          <p className="leading-relaxed">
            &copy; 2026 Monograph E-Commerce Logistics Inc. All rights reserved. Precision craft under JWT secure authentication.
          </p>
        </div>
      </footer>

      {/* OVERLAY DRAWERS & MODALS */}

      {/* 1. Shopping Bag Drawer */}
      <CartDrawer
        products={products}
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckoutClick={() => setView('checkout')}
        onAuthClick={() => setIsAuthOpen(true)}
        isAuthenticated={user !== null}
      />

      {/* 2. User Authentication Dialog Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* 3. Product Quick View Detail Modal */}
      {quickViewProduct && (
        <ProductDetailModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainStoreApp />
      </CartProvider>
    </AuthProvider>
  );
}
