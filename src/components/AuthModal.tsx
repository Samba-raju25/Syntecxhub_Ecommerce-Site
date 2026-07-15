import React, { useState } from 'react';
import { X, Lock, Mail, User, Loader2, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from './AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { login, register } = useAuth();
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const url = isLoginView ? '/api/auth/login' : '/api/auth/register';
    const payload = isLoginView ? { email, password } : { email, password, name };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication process failed.');
      }

      if (isLoginView) {
        login(data.token, data.user);
      } else {
        register(data.token, data.user);
      }

      onClose();
    } catch (err: any) {
      setError(err.message || 'An unexpected authentication error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickFill = (role: 'admin' | 'customer') => {
    setError(null);
    if (role === 'admin') {
      setEmail('admin@shop.com');
      setPassword('admin');
      setIsLoginView(true);
    } else {
      setEmail('user@shop.com');
      setPassword('user');
      setIsLoginView(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl border border-slate-100 w-full max-w-md shadow-2xl overflow-hidden relative flex flex-col">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Head Branding banner */}
        <div className="px-6 pt-8 pb-4 text-center">
          <h2 className="font-display font-bold text-2xl text-slate-900 leading-tight">
            {isLoginView ? 'Welcome Back' : 'Join Aura Membership'}
          </h2>
          <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
            {isLoginView 
              ? 'Sign in to access your dashboard, shopping cart, and orders.' 
              : 'Create an account to track shipments and order custom setups.'}
          </p>
        </div>

        {/* Credentials testing helpers */}
        <div className="px-6 py-3 bg-slate-50 border-y border-slate-100 flex flex-col gap-2">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-mono text-center">Quick Access Testing Profiles</span>
          <div className="flex gap-2">
            <button
              onClick={() => handleQuickFill('admin')}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100/50 text-[11px] text-indigo-700 font-bold rounded-xl transition-all shadow-sm"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Profile</span>
            </button>
            <button
              onClick={() => handleQuickFill('customer')}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-slate-100 border border-slate-200/80 hover:bg-slate-200/50 text-[11px] text-slate-700 font-bold rounded-xl transition-all shadow-sm"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Customer Profile</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold leading-relaxed">
              {error}
            </div>
          )}

          {/* Registration specific - Name Input */}
          {!isLoginView && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
                />
              </div>
            </div>
          )}

          {/* Email Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="user@shop.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-400 bg-slate-50/50 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-1.5 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-semibold shadow-md transition-all mt-6"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>{isLoginView ? 'Authenticate Account' : 'Register Aura Membership'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Footer view toggle */}
          <div className="pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setIsLoginView(!isLoginView);
                setError(null);
              }}
              className="text-xs text-slate-500 hover:text-slate-900 transition-colors"
            >
              {isLoginView 
                ? "Don't have an account? Create one" 
                : 'Already have an Aura account? Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
