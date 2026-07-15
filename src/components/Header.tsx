import React from 'react';
import { ShoppingBag, User, LogOut, Settings, ListOrdered, ShoppingCart } from 'lucide-react';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';

interface HeaderProps {
  onCartClick: () => void;
  onAuthClick: () => void;
  onOrdersClick: () => void;
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onCartClick,
  onAuthClick,
  onOrdersClick,
  currentTab,
  setCurrentTab
}) => {
  const { user, logout } = useAuth();
  const { getCartCount } = useCart();

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand Name */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => {
            setCurrentTab('shop');
          }}>
            <div className="w-6 h-6 border-2 border-slate-900 rounded-sm flex items-center justify-center bg-slate-900 text-white">
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
            <span className="font-display font-bold text-2xl tracking-tighter text-slate-900">
              MONOGRAPH
            </span>
          </div>

          {/* Center Navigation for Shop/Admin */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
            <button
              onClick={() => setCurrentTab('shop')}
              className={`pb-1 transition-colors ${
                currentTab === 'shop'
                  ? 'text-slate-900 border-b-2 border-slate-900 font-bold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Store
            </button>
            {user && user.role === 'admin' && (
              <button
                onClick={() => setCurrentTab('admin')}
                className={`pb-1 flex items-center space-x-1.5 transition-colors ${
                  currentTab === 'admin'
                    ? 'text-slate-900 border-b-2 border-slate-900 font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}
          </nav>

          {/* Action Icons */}
          <div className="flex items-center space-x-2">
            {/* View Orders (for logged-in customers/admins) */}
            {user && (
              <button
                onClick={onOrdersClick}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors relative"
                title="Your Orders"
              >
                <ListOrdered className="w-5 h-5" />
              </button>
            )}

            {/* Cart Button */}
            <button
              onClick={onCartClick}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors relative"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {getCartCount() > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white ring-2 ring-white">
                  {getCartCount()}
                </span>
              )}
            </button>

            {/* Auth Section */}
            {user ? (
              <div className="flex items-center pl-2 border-l border-slate-200 ml-1">
                <div className="hidden sm:flex flex-col text-right mr-3">
                  <span className="text-xs font-semibold text-slate-900 leading-none mb-0.5">
                    {user.name}
                  </span>
                  <span className="text-[10px] text-slate-500 capitalize leading-none font-mono">
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  title="Log Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onAuthClick}
                className="flex items-center space-x-1 px-3.5 py-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-colors ml-1"
              >
                <User className="w-4 h-4" />
                <span>Log In</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
