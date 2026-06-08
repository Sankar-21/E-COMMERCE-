import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { 
  Search, 
  Plus, 
  Sparkles, 
  ShoppingBag, 
  Filter, 
  HelpCircle,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CatalogViewProps {
  onSelectProduct: (product: Product) => void;
  setActiveTab: (tab: string) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({ onSelectProduct, setActiveTab }) => {
  const { 
    products, 
    loadingProducts, 
    addToCart, 
    isAdmin, 
    seedDefaultCatalog,
    user,
    loginWithGoogle
  } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [seeding, setSeeding] = useState(false);

  // Extract categories from products dynamically
  const categories = useMemo(() => {
    const list = products.map(p => p.category);
    return ['All', ...Array.from(new Set(list))];
  }, [products]);

  // Filter products by category & search string
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.category.toLowerCase().includes(searchTerm.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [products, selectedCategory, searchTerm]);

  const handleSeedCatalog = async () => {
    setSeeding(true);
    try {
      await seedDefaultCatalog();
    } finally {
      setSeeding(false);
    }
  };

  if (loadingProducts) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="w-8 h-8 border-2 border-neutral-200 border-t-black rounded-full animate-spin" />
        <p className="font-serif italic text-sm text-ink-dark">Synchronizing curation database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-4">
      {/* Editorial Hero Banner */}
      <div className="bg-[#E8E6E1] rounded-sm p-8 sm:p-12 text-[#1C1C1C] flex flex-col justify-between relative overflow-hidden border border-ink shadow-xs">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] bg-[size:20px_20px]" />
        
        <div className="relative z-10 max-w-xl space-y-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/70 rounded-full border border-ink backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span className="text-micro font-bold text-[#1C1C1C]">Series 02 / New Arrivals</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal leading-tight tracking-tight italic text-ink-dark">
            Sculptural Form <br />& Daily Utility
          </h1>
          <p className="font-sans text-sm text-[#1C1C1C]/80 leading-relaxed max-w-sm">
            Bespoke engineering, precision workstations, and minimalist lifestyle accessories configured to empower your absolute flow.
          </p>
        </div>

        {isAdmin && products.length === 0 && (
          <div className="relative z-10 mt-8 pt-6 border-t border-ink flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-serif italic font-bold text-sm text-ink-dark">Empty Catalog Detected</p>
              <p className="font-sans text-xs text-neutral-600">Bootstrap your brand instantly with high-fidelity items.</p>
            </div>
            <button
              onClick={handleSeedCatalog}
              disabled={seeding}
              className="flex items-center gap-2 bg-black text-white hover:bg-neutral-800 px-6 py-3 rounded-sm font-bold text-micro tracking-widest disabled:opacity-50 transition-colors"
            >
              {seeding ? 'Seeding...' : 'Seed Premium Store Data'}
            </button>
          </div>
        )}
      </div>

      {/* Database Empty Alert for Guests */}
      {products.length === 0 && (
        <div className="border border-ink bg-white rounded-sm p-12 text-center max-w-md mx-auto space-y-6">
          <div className="w-12 h-12 bg-editorial-bg text-[#1C1C1C] border border-ink rounded-full flex items-center justify-center mx-auto">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-serif text-xl italic text-ink-dark">The Catalog is Empty</h3>
            <p className="font-sans text-xs text-gray-500 mt-2 leading-relaxed">
              {isAdmin 
                ? "Your database is empty. You can seed the premium catalog items below, or register a new product under Admin Operations."
                : "The curation pipeline has not been seeded yet. Log in as an administrator to bootstrap premium catalog items instantly."}
            </p>
          </div>

          <div className="pt-2">
            {!user ? (
              <button
                onClick={loginWithGoogle}
                className="w-full bg-black hover:bg-neutral-800 text-white transition-colors py-2.5 px-5 rounded-none text-micro font-bold cursor-pointer uppercase tracking-wider"
              >
                Sign In with Google to Seed
              </button>
            ) : isAdmin ? (
              <button
                onClick={handleSeedCatalog}
                disabled={seeding}
                className="w-full bg-black hover:bg-neutral-800 text-white transition-colors py-2.5 px-5 rounded-none text-micro font-bold cursor-pointer uppercase tracking-wider disabled:opacity-50"
              >
                {seeding ? 'Seeding Catalog...' : 'Seed Curation Catalog'}
              </button>
            ) : (
              <p className="text-xs text-rose-600 font-sans leading-relaxed">
                Log out and sign back in using <strong className="font-serif italic font-bold">sankarmass387@gmail.com</strong> to seed the database.
              </p>
            )}
          </div>

          {!isAdmin && (
            <p className="text-micro text-neutral-400 font-semibold tracking-widest pt-1 border-t border-ink/10">
              AeroMarket Curation Active
            </p>
          )}
        </div>
      )}

      {products.length > 0 && (
        <div className="space-y-6">
          {/* Filters and Search Console */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-ink pb-5">
            {/* Category selection tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-micro font-bold py-2 px-4 rounded-sm transition-all border cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-black text-white border-black'
                      : 'bg-white border-ink text-gray-500 hover:text-black hover:border-black'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Keyword Search Input */}
            <div className="relative w-full md:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search database..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs py-2 pl-9 pr-4 rounded-sm bg-white border border-ink focus:border-black outline-none transition-all placeholder-neutral-400 font-sans"
              />
            </div>
          </div>

          {/* Catalog Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-12 text-center text-neutral-400 font-serif italic text-sm">
              No objects discovered matching your search filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((product) => (
                <motion.div
                  key={product.id}
                  layoutId={`product-card-${product.id}`}
                  className="bg-white border border-ink rounded-sm overflow-hidden group hover:border-[#1C1C1C]/40 transition-colors duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Card Media Header */}
                    <div 
                      onClick={() => onSelectProduct(product)}
                      className="aspect-square bg-[#E8E6E1]/30 overflow-hidden relative cursor-pointer border-b border-ink"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                      />

                      {/* Stock Alert Tags */}
                      {product.stock === 0 ? (
                        <div className="absolute top-3 left-3 px-2 py-1 bg-black text-white text-micro font-bold rounded-none flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Out of stock
                        </div>
                      ) : product.stock <= 3 ? (
                        <div className="absolute top-3 left-3 px-2 py-1 bg-orange-600 text-white text-micro font-bold rounded-none flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 animate-pulse" /> Low Stock: {product.stock}
                        </div>
                      ) : null}

                      {/* Category Label */}
                      <span className="absolute bottom-3 right-3 text-[9px] font-bold tracking-widest uppercase py-1 px-2.5 bg-white text-ink-dark border border-ink rounded-none shadow-xs">
                        {product.category}
                      </span>
                    </div>

                    {/* Body Content */}
                    <div className="p-5 space-y-3">
                      <div 
                        onClick={() => onSelectProduct(product)}
                        className="space-y-1 cursor-pointer"
                      >
                        <h3 className="font-serif text-lg text-ink-dark font-semibold group-hover:underline">
                          {product.name}
                        </h3>
                        <p className="font-sans text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                          {product.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-ink flex items-end justify-between bg-[#FAF9F6]/20">
                    <div className="flex flex-col">
                      <span className="text-micro text-neutral-400 font-bold leading-none">Catalog Price</span>
                      <span className="font-serif italic font-normal text-xl text-ink-dark mt-1">${product.price.toFixed(2)}</span>
                    </div>

                    {product.stock > 0 ? (
                      <button
                        onClick={() => addToCart(product)}
                        className="flex items-center gap-1.5 bg-black hover:bg-neutral-800 text-white transition-colors py-2 px-4 rounded-sm hover:shadow-xs cursor-pointer text-micro font-bold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Purchase
                      </button>
                    ) : (
                      <button
                        disabled
                        className="text-micro font-bold py-2 px-4 rounded-sm text-neutral-400 bg-neutral-100 cursor-not-allowed border border-ink"
                      >
                        Sold Out
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
