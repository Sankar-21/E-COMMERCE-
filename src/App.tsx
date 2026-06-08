/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { NavigationBar } from './components/NavigationBar';
import { CatalogView } from './components/CatalogView';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { CartView } from './components/CartView';
import { OrdersView } from './components/OrdersView';
import { AdminDashboard } from './components/AdminDashboard';
import { Product } from './types';
import { ShoppingBag, Key } from 'lucide-react';

function StoreFront() {
  const [activeTab, setActiveTab] = useState('catalog');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { user, profile, loginWithGoogle } = useStore();

  const renderContent = () => {
    switch (activeTab) {
      case 'catalog':
        return <CatalogView onSelectProduct={setSelectedProduct} setActiveTab={setActiveTab} />;
      case 'cart':
        return <CartView setActiveTab={setActiveTab} />;
      case 'orders':
        return <OrdersView setActiveTab={setActiveTab} />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <CatalogView onSelectProduct={setSelectedProduct} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-editorial-bg flex flex-col justify-between text-ink-dark selection:bg-ink-dark selection:text-white font-sans">
      <div>
        {/* Core Header Controls */}
        <NavigationBar activeTab={activeTab} setActiveTab={setActiveTab} />
        
        {/* Main Work Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {/* Subtle Auth Hint for Guests */}
          {!user && activeTab === 'catalog' && (
            <div className="mb-6 bg-white border border-ink rounded-sm p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3 text-xs">
                <div className="p-1.5 bg-editorial-bg text-ink-dark/80 rounded-sm">
                  <Key className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="font-serif font-bold text-ink-dark">Demo Testing Guide :</span>
                  <span className="text-neutral-500 ml-1">Log in using any Google account. For premium admin triggers (creation & state updates), use <strong className="font-serif">sankarmass387@gmail.com</strong>.</span>
                </div>
              </div>
              <button
                onClick={loginWithGoogle}
                className="text-micro font-bold bg-ink-dark text-white hover:bg-neutral-800 py-2 px-4 rounded-sm transition-colors cursor-pointer"
              >
                Sign In Now
              </button>
            </div>
          )}

          {renderContent()}
        </main>
      </div>

      {/* Sleek Minimalist Footer */}
      <footer className="border-t border-ink bg-[#FAF9F6] py-10 mt-16 text-center text-xs font-sans text-neutral-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2.5 shrink-0 opacity-80">
            <div className="p-1.5 bg-ink-dark text-white rounded-xs">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <span className="font-serif font-bold text-ink-dark text-lg tracking-tight">AeroMarket</span>
            <span className="text-micro text-gray-500 leading-none">Automated Hardware Systems</span>
          </div>
          
          <p className="max-w-xl md:text-right leading-relaxed text-gray-500 font-sans text-xs">
            © 2026 AeroMarket Systems. Built securely on real-time Google Cloud Firestore and secure popup Google Authentication.
          </p>
        </div>
      </footer>

      {/* Selected Product card hover details modal overlay */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StoreFront />
    </StoreProvider>
  );
}
