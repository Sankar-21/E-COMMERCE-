import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Trash2, 
  ShoppingBag, 
  ChevronRight, 
  Plus, 
  Minus, 
  CreditCard, 
  CheckCircle2, 
  ArrowLeft,
  User,
  Mail,
  MapPin,
  RefreshCw
} from 'lucide-react';

interface CartViewProps {
  setActiveTab: (tab: string) => void;
}

export const CartView: React.FC<CartViewProps> = ({ setActiveTab }) => {
  const { 
    user, 
    profile, 
    cart, 
    updateCartQuantity, 
    removeFromCart, 
    cartTotal, 
    clearCart, 
    placeOrder,
    loginWithGoogle
  } = useStore();

  const [recipientName, setRecipientName] = useState(user?.displayName || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  
  const [placing, setPlacing] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);

  // Sync recipient name if auth logs inline
  React.useEffect(() => {
    if (user && !recipientName) {
      setRecipientName(user.displayName || '');
    }
  }, [user]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (cart.length === 0) return;
    if (!recipientName.trim() || !shippingAddress.trim()) return;

    setPlacing(true);
    try {
      const email = user.email || 'customer@aeromarket.com';
      // Append shipping address details to customer name/email for completeness if desired, or place order simply
      const addressString = `${recipientName} | Address: ${shippingAddress} | Tel: ${recipientPhone || 'N/A'}`;
      const orderId = await placeOrder(addressString, email);
      if (orderId) {
        setSuccessOrderId(orderId);
        clearCart();
      }
    } catch (err) {
      console.error("Checkout failure:", err);
    } finally {
      setPlacing(false);
    }
  };

  // If checkout success took place
  if (successOrderId) {
    return (
      <div className="max-w-md mx-auto py-12 px-6 text-center space-y-6 bg-white border border-ink rounded-sm shadow-xs">
        <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mx-auto border border-ink">
          <CheckCircle2 className="w-8 h-8 text-emerald-400" />
        </div>
        
        <div className="space-y-2">
          <h2 className="font-serif text-2xl italic font-normal text-ink-dark">Purchase Successful!</h2>
          <p className="font-sans text-xs text-neutral-500 leading-relaxed">
            Your piece has been registered securely. Real-time fulfillment logs are already broadcasting.
          </p>
        </div>

        <div className="bg-[#FAF9F6] border border-ink rounded-none p-4 space-y-1.5 text-left">
          <div className="flex justify-between items-center text-xs">
            <span className="text-micro font-bold text-gray-400">Order System ID:</span>
            <span className="font-serif italic text-neutral-800">{successOrderId}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-micro font-bold text-gray-400">Status Gateway:</span>
            <span className="px-2.5 py-0.5 rounded-none bg-black text-white font-serif text-[10px] italic font-semibold">Pending</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <button
            onClick={() => setActiveTab('orders')}
            className="w-full text-micro font-bold py-3.5 px-6 bg-black text-white hover:bg-neutral-800 transition-colors rounded-none cursor-pointer"
          >
            Track Order Progress
          </button>
          <button
            onClick={() => {
              setSuccessOrderId(null);
              setActiveTab('catalog');
            }}
            className="w-full text-micro font-bold py-3 text-neutral-400 hover:text-black transition-colors cursor-pointer underline"
          >
            Return to Catalog
          </button>
        </div>
      </div>
    );
  }

  // If cart is empty
  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-5 bg-white border border-ink p-8 rounded-sm">
        <div className="w-12 h-12 bg-[#FAF9F6] border border-ink text-[#1C1C1C] rounded-full flex items-center justify-center mx-auto">
          <ShoppingBag className="w-5 h-5" />
        </div>
        <div className="space-y-1.5">
          <h3 className="font-serif text-lg italic text-[#1C1C1C]">Your Cart is Currently Empty</h3>
          <p className="font-sans text-xs text-gray-500">
            There are no curated workspace or daily goods prepared for checkout.
          </p>
        </div>
        <button
          onClick={() => setActiveTab('catalog')}
          className="inline-flex items-center gap-1.5 bg-black hover:bg-neutral-800 text-white transition-colors py-3 px-6 rounded-sm text-micro font-bold cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Browse Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="py-4 space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-serif text-3xl font-normal leading-tight tracking-tight text-ink-dark">Selected Objects</h1>
        <p className="font-sans text-xs text-neutral-500">Review selected pieces and authorize shipping logistics.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Core Items List Block */}
        <div className="lg:col-span-2 space-y-4">
          <div className="border border-ink rounded-sm overflow-hidden bg-white divide-y divide-ink">
            {cart.map((item) => (
              <div key={item.product.id} className="p-4 sm:p-5 flex gap-4 items-center">
                
                {/* Thumb Graphic */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#FAF9F6] border border-ink rounded-none overflow-hidden shrink-0">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Meta details */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-serif text-base text-ink-dark font-semibold truncate hover:underline cursor-pointer">
                      {item.product.name}
                    </h4>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="p-1 px-2 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer rounded-none border border-transparent hover:border-rose-100"
                      title="Remove product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  
                  <span className="inline-block text-[9px] font-bold uppercase tracking-widest text-[#1C1C1C] py-0.5 px-2 bg-[#E8E6E1]/40 border border-ink rounded-none">
                    {item.product.category}
                  </span>

                  {/* Quantity and subtotals columns */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center border border-ink overflow-hidden bg-white p-0.5 rounded-none">
                      <button
                        onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                        className="p-1 px-2 hover:bg-[#FAF9F6] text-neutral-500 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 font-serif text-xs font-semibold text-ink-dark">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                        className="p-1 px-2 hover:bg-[#FAF9F6] text-neutral-500 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    
                    <div className="text-right">
                      <span className="font-serif italic font-normal text-ink-dark text-base">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>

                </div>

              </div>
            ))}
          </div>
        </div>

        {/* Aggregate Checkout Invoice Column */}
        <div className="space-y-6">
          
          {/* Invoice aggregation card */}
          <div className="border border-ink bg-white rounded-sm p-6 shadow-xs space-y-6">
            <h3 className="font-serif text-lg font-bold border-b border-ink pb-3 text-ink-dark">
              Receipt Invoice Summary
            </h3>

            <div className="space-y-3 font-sans text-xs">
              <div className="flex justify-between text-neutral-400">
                <span className="text-micro font-bold">Subtotal:</span>
                <span className="font-serif italic text-neutral-800">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span className="text-micro font-bold">Logistics & Airway:</span>
                <span className="font-serif text-emerald-700 italic font-semibold uppercase">Complimentary</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span className="text-micro font-bold">VAT Curation Fee:</span>
                <span className="font-mono text-neutral-800">$0.00</span>
              </div>
              <div className="border-t border-ink pt-3 flex justify-between items-baseline">
                <span className="font-serif font-bold text-ink-dark">Total Purchase:</span>
                <span className="font-serif italic text-2xl font-normal text-ink-dark">${cartTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* User State validation */}
            {user ? (
              <form onSubmit={handleCheckout} className="space-y-4 pt-4 border-t border-ink">
                <h4 className="text-micro font-bold text-gray-400">
                  Logistics & Delivery Data
                </h4>

                {/* Recipient Input */}
                <div className="space-y-1">
                  <label className="block text-micro font-bold text-gray-400">Recipient Name *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jean Dupont"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full text-xs py-2 pl-9 pr-4 rounded-sm border border-ink bg-white outline-none focus:border-black transition-all font-sans text-ink-dark"
                    />
                  </div>
                </div>

                {/* Shipping address Input */}
                <div className="space-y-1">
                  <label className="block text-micro font-bold text-gray-400">Fulfillment Address *</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. 42 Rue de l'Odéon, Paris"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      className="w-full text-xs py-2 pl-9 pr-4 rounded-sm border border-ink bg-white outline-none focus:border-black transition-all font-sans text-ink-dark"
                    />
                  </div>
                </div>

                {/* Optional Phone */}
                <div className="space-y-1">
                  <label className="block text-micro font-bold text-gray-400">Contact Telephone (Optional)</label>
                  <input
                    type="tel"
                    placeholder="e.g. +33 1 42 68 53 00"
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    className="w-full text-xs py-2 px-3 rounded-sm border border-ink bg-white outline-none focus:border-black transition-all font-sans text-ink-dark"
                  />
                </div>

                {/* Complete Checkout submission */}
                <button
                  type="submit"
                  disabled={placing}
                  className="w-full flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white transition-all py-3.5 px-6 rounded-sm text-micro font-bold cursor-pointer disabled:opacity-50"
                >
                  {placing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Securing Order Batch...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      Place Secure Order • ${cartTotal.toFixed(2)}
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="pt-4 border-t border-ink text-center space-y-3">
                <p className="font-sans text-xs text-neutral-500">
                  Authentication matches historical logs. Please log in first.
                </p>
                <button
                  onClick={loginWithGoogle}
                  className="w-full bg-white hover:bg-[#FAF9F6] border border-ink text-ink-dark transition-all py-3 px-6 rounded-sm text-micro font-bold cursor-pointer flex items-center justify-center gap-2"
                >
                  <User className="w-4 h-4" />
                  Sign In to Purchase
                </button>
              </div>
            )}

          </div>

          <p className="text-micro text-center text-neutral-400 font-semibold tracking-widest">
            AeroMarket Gateway S.02
          </p>

        </div>

      </div>
    </div>
  );
};
