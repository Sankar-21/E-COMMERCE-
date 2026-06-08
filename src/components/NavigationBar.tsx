import React from 'react';
import { useStore } from '../context/StoreContext';
import { 
  ShoppingBag, 
  ShoppingCart, 
  Package, 
  Settings, 
  LogOut, 
  LogIn, 
  User,
  Database
} from 'lucide-react';

interface NavigationBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const NavigationBar: React.FC<NavigationBarProps> = ({ activeTab, setActiveTab }) => {
  const { 
    user, 
    profile, 
    isAdmin, 
    loginWithGoogle, 
    logout, 
    cartCount, 
    connectionStatus 
  } = useStore();

  return (
    <nav className="sticky top-0 z-40 w-full bg-[#FAF9F6] border-b border-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo & Brand ID */}
          <div 
            onClick={() => setActiveTab('catalog')} 
            className="flex items-baseline gap-2 cursor-pointer group"
          >
            <span className="font-serif text-3xl tracking-tighter font-black text-ink-dark transition-all group-hover:opacity-85">AeroMarket</span>
            <span className="text-micro text-gray-400 hidden sm:inline tracking-widest font-normal">S.02</span>
          </div>

          {/* Navigation Links and Tabs */}
          <div className="hidden md:flex items-center gap-8">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`text-micro font-bold tracking-widest transition-all pb-1 border-b-2 ${
                activeTab === 'catalog' 
                  ? 'text-ink-dark border-ink-dark' 
                  : 'text-gray-400 border-transparent hover:text-ink-dark'
              }`}
            >
              Catalog
            </button>

            {user && (
              <button
                onClick={() => setActiveTab('orders')}
                className={`flex items-center gap-1.5 text-micro font-bold tracking-widest transition-all pb-1 border-b-2 ${
                  activeTab === 'orders'
                    ? 'text-ink-dark border-ink-dark'
                    : 'text-gray-400 border-transparent hover:text-ink-dark'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                My Orders
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`flex items-center gap-1.5 text-micro font-bold tracking-widest transition-all pb-1 border-b-2 ${
                  activeTab === 'admin'
                    ? 'text-neutral-900 border-neutral-900'
                    : 'text-gray-400 border-transparent hover:text-neutral-900'
                }`}
              >
                <Settings className="w-3.5 h-3.5 text-neutral-800" />
                Admin Dashboard
              </button>
            )}
          </div>

          {/* User Details & Cart */}
          <div className="flex items-center gap-5">
            
            {/* Sync connection check (Subtle Editorial) */}
            <div className="flex items-center gap-2 px-3 py-1 bg-black text-white rounded-full text-micro" title="Database status">
              <div className={`w-1.5 h-1.5 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-400 animate-pulse' :
                connectionStatus === 'checking' ? 'bg-amber-400 animate-pulse' : 'bg-rose-500'
              }`} />
              <span className="font-sans font-bold leading-none text-[8px] tracking-wider">
                {connectionStatus === 'connected' ? 'LIVE SYNC' : connectionStatus === 'checking' ? 'SYNCING' : 'OFFLINE'}
              </span>
            </div>

            {/* Shopping Cart Button */}
            <button
              onClick={() => setActiveTab('cart')}
              className={`relative p-2 text-ink-dark/80 hover:text-ink-dark transition-colors rounded-sm hover:bg-neutral-100 ${
                activeTab === 'cart' ? 'bg-neutral-100 text-ink-dark' : ''
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-none bg-black text-[9px] font-bold text-white shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Authentication profile dropdown / Login inline */}
            {user ? (
              <div className="flex items-center gap-3 border-l border-ink pl-4">
                <div className="hidden lg:flex flex-col text-right">
                  <span className="text-xs font-bold text-ink-dark tracking-tight">
                    {profile?.name || user.displayName || 'Customer'}
                  </span>
                  <span className="text-[10px] font-mono text-gray-400 font-bold tracking-widest uppercase mt-0.5">
                    {profile?.role || 'customer'}
                  </span>
                </div>
                <div className="p-1 hover:bg-neutral-100 rounded-sm transition-colors">
                  <button 
                    onClick={logout} 
                    className="p-1.5 text-gray-400 hover:text-ink-dark rounded-xs" 
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={loginWithGoogle}
                className="flex items-center gap-2 bg-ink-dark text-white hover:bg-neutral-800 transition-colors py-2 px-5 rounded-xs text-micro font-bold shadow-xs"
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </nav>
  );
};
