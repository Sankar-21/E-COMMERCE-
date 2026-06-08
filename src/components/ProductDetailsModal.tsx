import React, { useState } from 'react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { X, ShoppingCart, Info, Minus, Plus, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductDetailsModalProps {
  product: Product;
  onClose: () => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({ product, onClose }) => {
  const { addToCart } = useStore();
  const [quantity, setQuantity] = useState(1);

  const incrementQty = () => {
    setQuantity(prev => Math.min(prev + 1, product.stock));
  };

  const decrementQty = () => {
    setQuantity(prev => Math.max(prev - 1, 1));
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      {/* Background click to dismiss */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Dialog Content Card */}
      <motion.div 
        layoutId={`product-card-${product.id}`}
        className="relative bg-white rounded-sm w-full max-w-2xl overflow-hidden shadow-xl flex flex-col md:flex-row z-10 border border-ink"
      >
        {/* Dismiss Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-20 p-2 bg-white/90 hover:bg-neutral-100 text-[#1C1C1C] border border-ink rounded-none transition-transform hover:scale-102"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Media Block Left */}
        <div className="w-full md:w-1/2 aspect-square md:aspect-auto bg-[#E8E6E1]/20 relative border-r border-ink">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <span className="absolute bottom-4 left-4 text-[9px] font-bold tracking-widest uppercase py-1.5 px-3 bg-black text-white rounded-none">
            {product.category}
          </span>
        </div>

        {/* Info Block Right */}
        <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <span className="text-micro font-bold text-gray-400">Curated Object</span>
              <h2 className="font-serif italic text-2xl font-semibold leading-tight text-ink-dark">
                {product.name}
              </h2>
            </div>

            <div className="flex flex-col">
              <span className="text-micro text-neutral-400 font-bold leading-none">Price per Unit</span>
              <span className="font-serif italic text-3xl font-normal text-ink-dark mt-1">${product.price.toFixed(2)}</span>
            </div>

            <p className="font-sans text-xs text-neutral-600 leading-relaxed">
              {product.description}
            </p>

            {/* Availability Stock indicators */}
            <div className="flex items-center gap-2 pt-1">
              <span className={`w-1.5 h-1.5 rounded-full ${product.stock > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
              <span className="font-sans text-xs font-semibold text-neutral-600">
                {product.stock > 0 
                  ? `${product.stock} pieces available` 
                  : 'Out of curation stock'}
              </span>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-ink">
            {product.stock > 0 ? (
              <div className="space-y-4">
                {/* Quantity selector dial */}
                <div className="flex items-center justify-between">
                  <span className="text-micro font-bold text-neutral-400">Quantity</span>
                  <div className="flex items-center border border-ink overflow-hidden bg-[#FAF9F6] px-1 py-0.5 rounded-none">
                    <button
                      onClick={decrementQty}
                      className="p-1 px-2 hover:bg-neutral-200/50 text-neutral-600 active:scale-95 transition-all cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-3 font-serif italic text-sm text-ink-dark font-medium">{quantity}</span>
                    <button
                      onClick={incrementQty}
                      className="p-1 px-2 hover:bg-neutral-200/50 text-neutral-600 active:scale-95 transition-all cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Confirm Append Cart */}
                <button
                  onClick={handleAddToCart}
                  className="w-full flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white transition-colors py-3 px-6 rounded-none shadow-xs cursor-pointer text-micro font-bold"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Request Piece • ${(product.price * quantity).toFixed(2)}
                </button>
              </div>
            ) : (
              <button
                disabled
                className="w-full text-micro font-bold py-3 px-6 text-neutral-400 bg-neutral-100 border border-ink rounded-none cursor-not-allowed"
              >
                Curation Sold Out
              </button>
            )}
            
            <p className="font-sans text-[9px] text-center text-neutral-400 font-bold uppercase tracking-widest">
              Secure Cloud Processing Enabled
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
